/**
 * simulate.js — distribution & determinism checks for the Phantom Cards engine.
 * Usage: node scripts/simulate.js [packs]
 * Reads ../data.js (build first: python3 scripts/pbz-cards/build_pbz_dataset.py).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  Pool,
  mulberry32,
  openPack,
  battleSim,
  makeCpuDeck,
  bossForDate,
  bossAttack,
  applyPull,
  newSave,
  validateSave,
  completion,
  TIERS,
  GOLD_EVERY,
  RAINBOW_EVERY,
} from "../engine.js";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "..", "data.js"), "utf8");
const data = JSON.parse(raw.slice(raw.indexOf("=") + 1, raw.lastIndexOf(";")));
const pool = new Pool(data.cards);
const N = Number(process.argv[2] || 10000);

let failures = 0;
function check(name, cond, detail = "") {
  const mark = cond ? "PASS" : "FAIL";
  if (!cond) failures++;
  console.log(`[${mark}] ${name}${detail ? " — " + detail : ""}`);
}

/* ---- 1. tier distribution over N packs ---- */
const rng = mulberry32(42);
const pity = { totalPacks: 0, sinceGold: 0, sinceRainbow: 0 };
const tierCount = TIERS.map(() => 0);
let goldPacks = 0;
let rainbowPacks = 0;
let goldViolations = 0;
let rainbowViolations = 0;
const save = newSave(0);
for (let p = 0; p < N; p++) {
  const { type, cards } = openPack(pool, rng, pity, { isDailyFirst: false });
  if (type === "gold") {
    goldPacks++;
    if (Math.max(...cards.map((c) => c.r)) < 2) goldViolations++;
  }
  if (type === "rainbow") {
    rainbowPacks++;
    if (Math.max(...cards.map((c) => c.r)) < 3) rainbowViolations++;
  }
  applyPull(save, cards, 0);
  for (const c of cards) tierCount[c.r]++;
}
const totalPulls = N * 5;
console.log(`\n== ${N} packs / ${totalPulls} cards (pool n=${pool.size}) ==`);
const header = TIERS.map((t, i) => `${t} ${((100 * tierCount[i]) / totalPulls).toFixed(2)}%(pool ${(100 * pool.rates[i]).toFixed(2)}%)`).join("  ");
console.log(header);
for (let t = 0; t < TIERS.length; t++) {
  const actual = tierCount[t] / totalPulls;
  const target = pool.rates[t];
  // Pity (1/5 of packs get an SR+ slot, 1/20 an SSR+ slot) intentionally lifts
  // top-tier rates; tolerance accounts for that plus sampling noise.
  const tol = Math.max(0.005, target * 0.1) + 0.02;
  check(`tier ${TIERS[t]} within tolerance`, Math.abs(actual - target) <= tol, `actual ${(actual * 100).toFixed(2)}% vs pool ${(target * 100).toFixed(2)}%`);
}
// Rainbow packs supersede gold on every RAINBOW_EVERY-th pack.
check(`gold pity count == floor(N/${GOLD_EVERY}) - floor(N/${RAINBOW_EVERY})`, goldPacks === Math.floor(N / GOLD_EVERY) - Math.floor(N / RAINBOW_EVERY), `${goldPacks} gold packs`);
check(`rainbow pity count == floor(N/${RAINBOW_EVERY})`, rainbowPacks === Math.floor(N / RAINBOW_EVERY), `${rainbowPacks} rainbow packs`);
check("gold packs always contain SR+", goldViolations === 0);
check("rainbow packs always contain SSR+", rainbowViolations === 0);

/* ---- 2. determinism ---- */
const r1 = mulberry32(7);
const r2 = mulberry32(7);
const p1 = { totalPacks: 0 };
const p2 = { totalPacks: 0 };
const a = openPack(pool, r1, p1);
const b = openPack(pool, r2, p2);
check("same seed → identical pack", JSON.stringify(a.cards.map((c) => c.i)) === JSON.stringify(b.cards.map((c) => c.i)));

/* ---- 3. battle sanity ---- */
let wins = 0;
let losses = 0;
const brng = mulberry32(99);
for (let i = 0; i < 200; i++) {
  // True mirror: the same deck on both sides. Identical stats produce many
  // simultaneous KOs (draws), so balance = A and B win counts staying close.
  const deck = makeCpuDeck(pool, brng, pool.cards.slice(0, 5));
  const res = battleSim(deck, deck.slice(), brng);
  if (res.winner === "A") wins++;
  else if (res.winner === "B") losses++;
}
check("true mirror battles balanced (A≈B, draws allowed)", Math.abs(wins - losses) <= 20, `A ${wins} / B ${losses} / draw ${200 - wins - losses}`);
check("battle log non-empty", battleSim(makeCpuDeck(pool, brng, pool.cards.slice(0, 5)), makeCpuDeck(pool, brng, pool.cards.slice(0, 5)), brng).log.length > 0);

/* ---- 4. boss determinism ---- */
const boss1 = bossForDate(pool, "2026-11-03");
const boss2 = bossForDate(pool, "2026-11-03");
check("boss deterministic per date", boss1.card.i === boss2.card.i && boss1.hp === boss2.hp, `${boss1.card.t} hp=${boss1.hp}`);
const attempt = bossAttack(boss1, makeCpuDeck(pool, mulberry32(1), pool.cards.slice(0, 5)), mulberry32(1));
check("boss attack deals damage", attempt.total > 0, `total ${attempt.total}`);

/* ---- 5. save roundtrip ---- */
const exported = JSON.parse(JSON.stringify(save));
const v = validateSave({ ...exported, v: 1 }, pool);
check("save validates", v.ok);
const comp = completion(v.save, pool);
check("completion tracks pulls", comp.owned > 0 && comp.owned <= pool.size, `owned ${comp.owned}/${pool.size} (${(comp.pct * 100).toFixed(1)}%)`);
const bogus = validateSave({ ...exported, coll: { "boss-does-not-exist": 5 } }, pool);
check("unknown card ids dropped on import", bogus.ok && !bogus.save.coll["boss-does-not-exist"] && bogus.dropped === 1);

/* ---- 6. pool-update survival (cards added/removed by a future pool version) ---- */
// Shrink the pool by 20%: every remaining card id must survive validation with
// its count intact; removed ones are dropped. This is the "pool update" contract.
const keep = data.cards.slice(0, Math.floor(data.cards.length * 0.8));
const shrunkPool = new Pool(keep);
const v2 = validateSave(exported, shrunkPool);
const expectedKept = Object.keys(exported.coll).filter((id) => keep.some((c) => String(c.i) === id)).length;
check("pool shrink keeps owned cards of kept ids", v2.ok && Object.keys(v2.save.coll).length === expectedKept, `${Object.keys(v2.save.coll).length} kept / ${expectedKept} expected`);
const grownPool = new Pool(data.cards.concat({ i: "future-card", t: "Future Card", e: "", th: "", tag: "concept", r: 2, atk: 8000, def: 8000, u: "", ga: false, src: [], region: "" }));
const v3 = validateSave(exported, grownPool);
const comp3 = completion(v3.save, grownPool);
check("pool growth lowers completion pct (new collectible target)", v3.ok && comp3.pct < 1 && comp3.total === grownPool.size, `${(comp3.pct * 100).toFixed(1)}% of ${comp3.total}`);
check("completedAt survives pool updates", v3.save.completedAt === exported.completedAt);

console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : failures + " CHECKS FAILED"}`);
process.exit(failures === 0 ? 0 : 1);
