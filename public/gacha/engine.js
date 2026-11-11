/**
 * engine.js — pure game logic for PBZ Phantom Cards. No DOM, no fetch, no storage.
 * Forked from the WikiCards engine (23.wiki 百科/wikigacha), re-tiered 7→4.
 * Consumed by app.js (browser) and scripts/simulate.js (node).
 *
 * Data contract (see scripts/pbz-cards/build_pbz_dataset.py): each card is
 *   { i:<id>, t:<title>, t2:<zh title>, e:<extract>, e2:<zh extract>, th:<thumbUrl>,
 *     tag:<category>, r:<0..3>, atk:<0..15000>, def:<0..15000>, u:<sitePath>,
 *     ga:<guideAvailable>, src:[...], region:<name> }
 */

export const TIERS = ["N", "R", "SR", "SSR"];
export const TIER_KEYS = ["n", "r", "sr", "ssr"];
export const SAVE_VERSION = 1;
const NT = TIERS.length;

/* ---------------- PRNG ---------------- */

/** mulberry32: small, fast, deterministic. Returns () => float in [0,1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngRange(rng, min, max) {
  return min + rng() * (max - min);
}

export function rngInt(rng, n) {
  return Math.floor(rng() * n);
}

export function rngPick(rng, arr) {
  return arr[rngInt(rng, arr.length)];
}

/* ---------------- Pool ---------------- */

export class Pool {
  constructor(cards) {
    if (!Array.isArray(cards) || cards.length === 0) {
      throw new Error("Pool requires a non-empty cards array");
    }
    this.cards = cards;
    this.byTier = Array.from({ length: NT }, () => []);
    for (let idx = 0; idx < cards.length; idx++) {
      const c = cards[idx];
      if (typeof c.t !== "string" || !c.t) throw new Error("card missing title at index " + idx);
      const r = c.r;
      if (!Number.isInteger(r) || r < 0 || r > NT - 1) throw new Error("card bad rarity at index " + idx + ": " + c.t);
      if (typeof c.atk !== "number" || typeof c.def !== "number") {
        throw new Error("card missing atk/def: " + c.t);
      }
      this.byTier[r].push(idx);
    }
    // Empty tiers are allowed (small pools); their draw rate is 0.
    this.rates = this.byTier.map((b) => b.length / cards.length);
    this.bestTier = NT - 1;
    while (this.bestTier > 0 && this.byTier[this.bestTier].length === 0) this.bestTier--;
    // Precomputed ATK leaderboard for daily boss selection (top 40 of the pool:
    // SSR story bosses and Soul sit on top by the transparent stat formula).
    this.topAtk = cards
      .map((c, i) => ({ i, atk: c.atk }))
      .sort((a, b) => b.atk - a.atk || a.i - b.i)
      .slice(0, 40)
      .map((x) => x.i);
  }

  get size() {
    return this.cards.length;
  }
}

/* ---------------- Drawing ---------------- */

/** Draw one card; if minTier >= 0, resample tiers below minTier. */
export function drawCard(pool, rng, minTier = -1) {
  let tier;
  if (minTier < 0) {
    // Weighted tier pick by pool composition (empty tiers never selected).
    const roll = rng();
    let acc = 0;
    tier = pool.bestTier;
    for (let t = 0; t < NT; t++) {
      acc += pool.rates[t];
      if (roll < acc) {
        tier = t;
        break;
      }
    }
  } else {
    // Guaranteed slot: renormalized weights over non-empty tiers >= min.
    const eligible = [];
    for (let t = minTier; t < NT; t++) {
      if (pool.byTier[t].length > 0) eligible.push(t);
    }
    if (eligible.length === 0) eligible.push(pool.bestTier);
    const sum = eligible.reduce((s, t) => s + pool.rates[t], 0);
    const roll = rng();
    let acc = 0;
    tier = eligible[eligible.length - 1];
    for (const t of eligible) {
      acc += sum > 0 ? pool.rates[t] / sum : 1 / eligible.length;
      if (roll < acc) {
        tier = t;
        break;
      }
    }
  }
  const bucket = pool.byTier[tier];
  return pool.cards[bucket[rngInt(rng, bucket.length)]];
}

export const PACK_SIZE = 5;
export const PACK_CAP = 10;
export const PACK_REGEN_MS = 60 * 1000;
export const GOLD_EVERY = 5; // guaranteed SR+
export const RAINBOW_EVERY = 20; // guaranteed SSR+

/**
 * Open one pack. pity = mutable counters object
 * { totalPacks, sinceGold, sinceRainbow } — updated in place.
 * opts.isDailyFirst: today's first pack gets a guaranteed R+.
 * Returns { type, cards } — cards[0] is the guaranteed slot when type != normal.
 */
export function openPack(pool, rng, pity, opts = {}) {
  pity.totalPacks = (pity.totalPacks || 0) + 1;
  pity.sinceGold = (pity.sinceGold || 0) + 1;
  pity.sinceRainbow = (pity.sinceRainbow || 0) + 1;

  let type = "normal";
  let minTier = -1;
  if (pity.totalPacks % RAINBOW_EVERY === 0) {
    type = "rainbow";
    minTier = 3; // SSR+
    pity.sinceRainbow = 0;
  } else if (pity.totalPacks % GOLD_EVERY === 0) {
    type = "gold";
    minTier = 2; // SR+
    pity.sinceGold = 0;
  } else if (opts.isDailyFirst) {
    type = "daily";
    minTier = 1; // R+
  }

  const cards = [];
  for (let k = 0; k < PACK_SIZE; k++) {
    cards.push(k === 0 ? drawCard(pool, rng, minTier) : drawCard(pool, rng, -1));
  }
  return { type, cards };
}

/* ---------------- Pack regen ---------------- */

/** Refill packs from wall-clock time. Mutates packs {count,lastTs}; returns it. */
export function regenPacks(packs, nowTs) {
  if (typeof packs.count !== "number" || !Number.isFinite(packs.count)) {
    packs.count = PACK_CAP;
    packs.lastTs = nowTs;
    return packs;
  }
  if (packs.count >= PACK_CAP) {
    packs.lastTs = nowTs;
    return packs;
  }
  const elapsed = Math.max(0, nowTs - (packs.lastTs || nowTs));
  const gained = Math.floor(elapsed / PACK_REGEN_MS);
  if (gained > 0) {
    packs.count = Math.min(PACK_CAP, packs.count + gained);
    packs.lastTs = packs.count >= PACK_CAP ? nowTs : (packs.lastTs || nowTs) + gained * PACK_REGEN_MS;
  }
  return packs;
}

/* ---------------- Battle ---------------- */

export function unitFromCard(card) {
  return { card, atk: card.atk, def: card.def, hp: Math.round(3000 + card.def * 1.2), maxHp: Math.round(3000 + card.def * 1.2) };
}

export function hitDamage(atk, def, rng) {
  const raw = atk * rngRange(rng, 0.85, 1.15) - def * 0.35;
  return Math.max(50, Math.round(raw));
}

/** Auto-battle two decks of 5. Simultaneous rounds: all attacks in a round are
 *  locked at round start and resolved together, so neither side has initiative. */
export function battleSim(deckA, deckB, rng) {
  const a = deckA.map(unitFromCard);
  const b = deckB.map(unitFromCard);
  const log = [];
  const alive = (us) => us.some((u) => u.hp > 0);
  let round = 0;
  while (alive(a) && alive(b) && round < 200) {
    round++;
    // Lock in this round's actions based on pre-round HP.
    const acts = [];
    for (const u of a) {
      if (u.hp > 0) {
        const t = b.find((x) => x.hp > 0);
        if (t) acts.push({ side: "A", u, t });
      }
    }
    for (const u of b) {
      if (u.hp > 0) {
        const t = a.find((x) => x.hp > 0);
        if (t) acts.push({ side: "B", u, t });
      }
    }
    // Resolve simultaneously.
    for (const { side, u, t } of acts) {
      const dmg = hitDamage(u.atk, t.def, rng);
      t.hp = Math.max(0, t.hp - dmg);
      log.push({ side, round, u, t, name: u.card.t, target: t.card.t, dmg, hp: t.hp });
    }
  }
  const aliveA = a.filter((u) => u.hp > 0).length;
  const aliveB = b.filter((u) => u.hp > 0).length;
  const winner = aliveA === aliveB ? null : aliveA > aliveB ? "A" : "B";
  return { winner, log, a, b };
}

/** CPU deck: 5 cards with tiers centered on the player's average tier. */
export function makeCpuDeck(pool, rng, playerDeck) {
  const avg = playerDeck.reduce((s, c) => s + (c ? c.r : 0), 0) / Math.max(1, playerDeck.length);
  const base = Math.round(avg);
  const deck = [];
  for (let k = 0; k < 5; k++) {
    let t = Math.max(0, Math.min(NT - 1, base + (rng() < 0.5 ? -1 : rng() < 0.8 ? 0 : 1)));
    // Small pools may have empty tiers: walk down, then fall back to best non-empty.
    let guard = 0;
    while (pool.byTier[t].length === 0 && guard++ < NT) {
      t = t > 0 ? t - 1 : pool.bestTier;
    }
    const bucket = pool.byTier[t];
    deck.push(pool.cards[bucket[rngInt(rng, bucket.length)]]);
  }
  return deck;
}

/* ---------------- Daily boss ---------------- */

function dayOfYear(dateStr) {
  const d = new Date(dateStr + "T00:00:00Z");
  const start = Date.UTC(d.getUTCFullYear(), 0, 1);
  return Math.floor((d.getTime() - start) / 86400000) + 1;
}

/** Deterministic daily boss from the ATK leaderboard (strongest cards rotate). */
export function bossForDate(pool, dateStr) {
  const seed = parseInt(dateStr.replace(/-/g, ""), 10) >>> 0;
  const rng = mulberry32(seed);
  const cardIdx = pool.topAtk[rngInt(rng, pool.topAtk.length)];
  const card = pool.cards[cardIdx];
  const hp = 60000 + dayOfYear(dateStr) * 150;
  return { date: dateStr, card, hp, maxHp: hp, def: card.def };
}

/** One boss attempt with a 5-card deck; returns per-card damage and total. */
export function bossAttack(boss, deck, rng) {
  let total = 0;
  const perCard = deck.map((c) => {
    const dmg = Math.max(0, hitDamage(c.atk, boss.def, rng));
    total += dmg;
    return { card: c, dmg };
  });
  return { total, perCard };
}

/* ---------------- Save ---------------- */

export function newSave(nowTs) {
  return {
    v: SAVE_VERSION,
    created: nowTs,
    packs: { count: PACK_CAP, lastTs: nowTs },
    pity: { totalPacks: 0, sinceGold: 0, sinceRainbow: 0 },
    lastPackDate: "",
    coll: {}, // id -> count
    firstAt: {}, // id -> ts
    deck: [], // card ids
    boss: { date: "", dmg: 0, won: false },
    completedAt: 0, // ts when the pool was first completed (kept across pool updates)
    stats: { packsOpened: 0, cardsPulled: 0, byTier: [0, 0, 0, 0], battlesWon: 0, battlesLost: 0 },
  };
}

/** Apply pulled cards to collection + stats. Mutates save; returns list of {card, isNew, count}. */
export function applyPull(save, cards, nowTs) {
  const results = [];
  for (const c of cards) {
    const id = String(c.i);
    const isNew = !save.coll[id];
    save.coll[id] = (save.coll[id] || 0) + 1;
    if (isNew) save.firstAt[id] = nowTs;
    save.stats.cardsPulled += 1;
    save.stats.byTier[c.r] += 1;
    results.push({ card: c, isNew, count: save.coll[id] });
  }
  save.stats.packsOpened += 1;
  return results;
}

/** Structural validation + clamping for imported saves. Returns {ok, error, save, dropped}. */
export function validateSave(raw, pool) {
  if (!raw || typeof raw !== "object") return { ok: false, error: "save is not an object" };
  if (raw.v !== SAVE_VERSION) return { ok: false, error: "unsupported save version: " + raw.v };
  const s = newSave(raw.created || Date.now());
  // Collection: keep only ids present in the pool, clamp counts. Cards removed
  // from the pool by an update are dropped from the save (counted in `dropped`);
  // new pool cards simply show up as uncollected.
  const validIds = new Set(pool.cards.map((c) => String(c.i)));
  let dropped = 0;
  for (const [id, n] of Object.entries(raw.coll || {})) {
    if (validIds.has(id) && Number.isFinite(n) && n > 0) {
      s.coll[id] = Math.min(999, Math.floor(n));
    } else {
      dropped++;
    }
  }
  for (const [id, ts] of Object.entries(raw.firstAt || {})) {
    if (s.coll[id] && Number.isFinite(ts)) s.firstAt[id] = ts;
  }
  // Deck: keep up to 5 valid owned ids.
  s.deck = Array.isArray(raw.deck)
    ? raw.deck.map(String).filter((id) => s.coll[id]).slice(0, 5)
    : [];
  // Pity & packs: clamp into sane ranges.
  const p = raw.pity || {};
  s.pity.totalPacks = Math.max(0, Math.floor(p.totalPacks || 0));
  s.pity.sinceGold = Math.max(0, Math.floor(p.sinceGold || 0));
  s.pity.sinceRainbow = Math.max(0, Math.floor(p.sinceRainbow || 0));
  const pk = raw.packs || {};
  s.packs.count = Math.max(0, Math.min(PACK_CAP, Math.floor(pk.count ?? PACK_CAP)));
  s.packs.lastTs = Number.isFinite(pk.lastTs) ? pk.lastTs : Date.now();
  s.lastPackDate = typeof raw.lastPackDate === "string" ? raw.lastPackDate : "";
  const b = raw.boss || {};
  s.boss.date = typeof b.date === "string" ? b.date : "";
  s.boss.dmg = Math.max(0, Math.floor(b.dmg || 0));
  s.boss.won = !!b.won;
  s.completedAt = Number.isFinite(raw.completedAt) ? raw.completedAt : 0;
  const st = raw.stats || {};
  s.stats.battlesWon = Math.max(0, Math.floor(st.battlesWon || 0));
  s.stats.battlesLost = Math.max(0, Math.floor(st.battlesLost || 0));
  if (Array.isArray(st.byTier)) {
    for (let t = 0; t < NT; t++) s.stats.byTier[t] = Math.max(0, Math.floor(st.byTier[t] || 0));
  }
  return { ok: true, save: s, dropped };
}

/** Collection completion stats: { owned, total, pct, byTier: [{owned,total}] }. */
export function completion(save, pool) {
  let owned = 0;
  const byTier = pool.byTier.map((bucket, t) => ({ tier: t, owned: 0, total: bucket.length }));
  for (const bucket of pool.byTier) {
    for (const idx of bucket) {
      if (save.coll[String(pool.cards[idx].i)]) {
        owned++;
        byTier[pool.cards[idx].r].owned++;
      }
    }
  }
  return { owned, total: pool.size, pct: pool.size ? owned / pool.size : 0, byTier };
}
