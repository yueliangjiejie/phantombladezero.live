/**
 * app.js — Phantom Cards UI layer. All game math lives in engine.js; all state in
 * localStorage (pbz_cards_v1). No server, no accounts, no ads.
 * Bilingual (en/zh): zh card titles/extracts fall back to English when no
 * verified official translation exists (never invented).
 */
import {
  Pool,
  TIERS,
  SAVE_VERSION,
  mulberry32,
  openPack,
  regenPacks,
  applyPull,
  battleSim,
  makeCpuDeck,
  bossForDate,
  bossAttack,
  newSave,
  validateSave,
  completion,
  PACK_CAP,
  GOLD_EVERY,
  RAINBOW_EVERY,
} from "./engine.js";

/* ================= i18n ================= */
const I18N = {
  en: {
    langBtn: "中",
    backWiki: "Wiki",
    tabOpen: "Open", tabCollection: "Collection", tabBattle: "Battle", tabBoss: "Boss", tabAbout: "About",
    topOwned: "Cards collected", topPacks: "Packs available",
    packsFull: "Packs full",
    nextIn: "Next pack in {t}",
    full: "Full — opening regens 1/min",
    hint: 'Every pack = 5 cards. 1 pack per minute, up to 10.<br>Every 5th pack guarantees <b class="t2">SR+</b> · every 20th guarantees <b class="t3">SSR+</b> · daily first pack guarantees <b class="t1">R+</b>.',
    nextGold: "Next gold pack: <b>{g}</b> · next rainbow: <b>{r}</b>",
    newCard: "NEW",
    readGuide: "Read the guide", guideHub: "Guide hub", sourceLabel: "Sources", artCredit: "Art: S-GAME official media",
    addToDeck: "Add to deck", removeFromDeck: "Remove from deck",
    deckFull: "Deck is full (5)",
    removedDeck: "Removed from deck", addedDeck: "Added to deck",
    autofill: "⚡ Auto-fill best", clear: "Clear", yourDeck: "Your Deck", you: "You", cpu: "CPU",
    battle: "⚔️ Battle!", record: "Record: {w}W / {l}L",
    win: "Victory!", lose: "Defeat", draw: "Draw",
    needDeck: "Build a deck first (5 cards) — try Auto-fill.",
    autofillDone: "Deck auto-filled with your strongest cards",
    hits: "hits", ko: "— KO 💀",
    dailyBoss: "Daily boss", defLabel: "DEF", hpRemain: "HP remaining", yourDmg: "Your damage today", defeatedTag: "· ✅ defeated",
    attack: "🔥 Attack with your deck",
    bossReward: "Boss defeated! +1 bonus pack 🎉",
    bossDone: "Today's boss is already defeated. Come back tomorrow.",
    bossWinTitle: "Boss defeated!", bossWinBody: "{name} goes down after {dmg} total damage.", rewardPack: "Reward: +1 pack 🎴",
    dmgTitle: "Damage report", dmgTotal: "Total this attack: <b>{t}</b> · boss HP left: <b>{left}</b>", deals: "deals",
    collected: "{o} / {t} collected ({p}%)",
    sortNew: "Newest first", sortRarity: "Rarity (high→low)", sortAtk: "ATK (high→low)", sortDef: "DEF (high→low)", sortName: "Name A→Z",
    empty: "No cards yet — open your first pack!",
    all: "All", continue: "Continue",
    packRainbow: "🌈 Rainbow Pack", packGold: "✨ Gold Pack", packDaily: "🌞 Daily First Pack", pack: "Pack",
    completedTitle: "🎴 Collection complete!",
    completedBody: "You collected all {n} cards of pool v{v}. Claim your Card Collector badge on the Legends wall!",
    goLegends: "Go to Legends wall 🏆",
    statPacks: "Packs opened", statCards: "Cards pulled", statBattles: "Battles W/L",
    poolLine: "Pool: <b>{n}</b> cards · v{v} (built {d})",
    howTitle: "How it works",
    howList: [
      "Every card is a boss, Phantom Edge, location or world entry from Phantom Blade Zero.",
      "<b>Rarity</b> is rule-based and checkable: story-critical bosses = SSR, remaining story bosses = SR, optional bosses & regions = R, edges and world entries fill N.",
      "<b>ATK/DEF</b> follow a transparent formula: category base × rarity multiplier, with slight per-card variance. No hidden power level.",
      "Packs: 5 cards, 1 per minute up to 10. Gold pack every 5 (SR+), rainbow pack every 20 (SSR+), daily first pack R+.",
      "Daily boss: damage carries over within the day; first kill earns a bonus pack.",
      "Cards with a full guide article show \"Read the guide\"; the rest link to the guide hub. The gaps are our writing list.",
    ],
    dataTitle: "Your data",
    dataBody: "Progress is saved in this browser (localStorage). Export a backup before switching devices or clearing data.",
    export: "⬇️ Export backup", import: "⬆️ Import backup", reset: "🗑 Reset all",
    imported: "Backup imported: {n} cards restored", importBad: "Import failed: {e}",
    resetDone: "Save wiped. Fresh start!", confirmReset: "Wipe ALL progress in this browser? This cannot be undone.",
    creditsTitle: "Credits & license",
    poolSources: "Card pool sources",
    noscript: "Phantom Cards needs JavaScript to run.",
    foot: "Unofficial fan feature. Not affiliated with S-GAME.",
  },
  zh: {
    langBtn: "EN",
    backWiki: "主站",
    tabOpen: "抽卡", tabCollection: "图鉴", tabBattle: "对战", tabBoss: "首领", tabAbout: "关于",
    topOwned: "已收集卡牌", topPacks: "可用卡包",
    packsFull: "卡包已满",
    nextIn: "{t} 后恢复 1 包",
    full: "已满 — 开包后每分钟回 1 包",
    hint: '每包 5 张卡，每分钟回 1 包，上限 10 包。<br>每 5 包必出 <b class="t2">SR+</b> · 每 20 包必出 <b class="t3">SSR+</b> · 每日首包必出 <b class="t1">R+</b>。',
    nextGold: "下一个金包：<b>{g}</b> 包 · 下一个彩虹包：<b>{r}</b> 包",
    newCard: "新",
    readGuide: "查看攻略", guideHub: "攻略中心", sourceLabel: "来源", artCredit: "图：S-GAME 官方媒体素材",
    addToDeck: "加入卡组", removeFromDeck: "移出卡组",
    deckFull: "卡组已满（5 张）",
    removedDeck: "已移出卡组", addedDeck: "已加入卡组",
    autofill: "⚡ 自动填充最强", clear: "清空", yourDeck: "我的卡组", you: "我方", cpu: "对手",
    battle: "⚔️ 开战！", record: "战绩：{w} 胜 / {l} 负",
    win: "胜利！", lose: "败北", draw: "平局",
    needDeck: "先组建 5 张卡组 — 可用自动填充。",
    autofillDone: "已用最强卡牌自动填充卡组",
    hits: "攻击", ko: " — 击倒 💀",
    dailyBoss: "每日首领", defLabel: "防御", hpRemain: "剩余生命", yourDmg: "今日累计伤害", defeatedTag: "· ✅ 已击败",
    attack: "🔥 用我的卡组出击",
    bossReward: "首领已击败！奖励 1 个卡包 🎉",
    bossDone: "今日首领已被击败，明天再来。",
    bossWinTitle: "首领击败！", bossWinBody: "{name} 在累计 {dmg} 点伤害后倒下。", rewardPack: "奖励：+1 卡包 🎴",
    dmgTitle: "伤害报告", dmgTotal: "本次总伤害：<b>{t}</b> · 首领剩余生命：<b>{left}</b>", deals: "造成",
    collected: "已收集 {o} / {t}（{p}%）",
    sortNew: "最新优先", sortRarity: "稀有度（高→低）", sortAtk: "攻击（高→低）", sortDef: "防御（高→低）", sortName: "名称 A→Z",
    empty: "还没有卡 — 开出你的第一包！",
    all: "全部", continue: "继续",
    packRainbow: "🌈 彩虹包", packGold: "✨ 金包", packDaily: "🌞 每日首包", pack: "卡包",
    completedTitle: "🎴 图鉴完成！",
    completedBody: "你已集齐卡池 v{v} 全部 {n} 张卡。去 Legends 玩家墙领取你的集卡徽章吧！",
    goLegends: "前往 Legends 玩家墙 🏆",
    statPacks: "已开卡包", statCards: "已获得卡牌", statBattles: "对战 胜/负",
    poolLine: "卡池：<b>{n}</b> 张 · v{v}（构建于 {d}）",
    howTitle: "玩法说明",
    howList: [
      "每张卡都是《影之刃零》的一位首领、影兵、地点或世界条目。",
      "<b>稀有度</b>有可查证的规则：剧情关键首领 = SSR，其余主线首领 = SR，可选首领与地区 = R，影兵与世界条目补 N。",
      "<b>攻击/防御</b>遵循透明公式：类别基准 × 稀有度系数，加少量逐卡固定微调，没有隐藏强度。",
      "卡包：每包 5 张，每分钟回 1 包上限 10；每 5 包金包（SR+）、每 20 包彩虹包（SSR+）、每日首包 R+。",
      "每日首领：当日伤害累计继承，首杀奖励 1 个卡包。",
      "有完整攻略文章的卡显示\"查看攻略\"，其余跳攻略中心。图鉴缺口就是我们的选题清单。",
    ],
    dataTitle: "你的数据",
    dataBody: "进度保存在本浏览器（localStorage）。换设备或清数据前请先导出备份。",
    export: "⬇️ 导出备份", import: "⬆️ 导入备份", reset: "🗑 全部重置",
    imported: "备份已导入：恢复 {n} 张卡", importBad: "导入失败：{e}",
    resetDone: "已重置，重新开始！", confirmReset: "清空本浏览器的全部进度？不可撤销。",
    creditsTitle: "署名与许可",
    poolSources: "卡池资料来源",
    noscript: "Phantom Cards 需要 JavaScript 运行。",
    foot: "非官方粉丝功能，与 S-GAME 无关。",
  },
};

const TAG_LABEL = {
  en: { boss: "Boss", edge: "Phantom Edge", weapon: "Weapon", character: "Character", location: "Region", gear: "Gear", cosmetic: "Outfit", concept: "World", quest: "Quest" },
  zh: { boss: "首领", edge: "影兵", weapon: "武器", character: "角色", location: "区域", gear: "装备", cosmetic: "服装", concept: "世界条目", quest: "任务" },
};
const SRC_LABEL = {
  "game8-bosses": "Game8", "game8-weapons": "Game8", "fex-bosses": "Fextralife Wiki", "fex-edges": "Fextralife Wiki",
  "epic-edges": "Epic Games Store", "official-site": "S-GAME official site", site: "This site's guides",
};

/* ================= data & state ================= */
const DATA = window.PBZ_CARDS;
if (!DATA || !Array.isArray(DATA.cards) || !DATA.cards.length) {
  document.body.innerHTML = '<p style="padding:2rem">Dataset missing. Run <code>python3 scripts/pbz-cards/build_pbz_dataset.py</code>.</p>';
  throw new Error("PBZ_CARDS missing");
}
const pool = new Pool(DATA.cards);
const SAVE_KEY = "pbz_cards_v1";
const LANG_KEY = "pbz_lang";

let lang = "en";
try {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === "zh" || saved === "en") lang = saved;
} catch (e) { /* private mode */ }
let T = I18N[lang];

let save = loadSave();
const rng = mulberry32((Date.now() ^ Math.round(performance.now() * 1000)) >>> 0);

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (raw) {
      const v = validateSave(raw, pool);
      if (v.ok) return v.save;
      console.warn("save invalid, starting fresh:", v.error);
    }
  } catch (e) {
    console.warn("save unreadable", e);
  }
  return newSave(Date.now());
}
function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (e) {
    toast("Could not save progress: " + e.message);
  }
}

/* language helpers */
function dispName(c) { return lang === "zh" && c.t2 ? c.t2 : c.t; }
function dispExtract(c) { return lang === "zh" && c.e2 ? c.e2 : c.e || ""; }
function siteHref(u) { return lang === "zh" ? "/zh" + u : u; }
function setLang(l) {
  lang = l;
  T = I18N[l];
  try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* ignore */ }
  document.documentElement.lang = l === "zh" ? "zh-CN" : "en";
  applyStaticI18n();
  buildTierFilter();
  renderAll();
}

/* ================= tiny DOM helpers ================= */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}
let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}
function fmtNum(n) {
  return n.toLocaleString("en-US");
}
function todayStr() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function cardById(id) {
  return pool.cards.find((c) => String(c.i) === String(id));
}

/* ================= static i18n (index.html text) ================= */
function applyStaticI18n() {
  document.querySelectorAll("[data-i18n]").forEach((n) => {
    n.textContent = T[n.dataset.i18n];
  });
  document.title = lang === "zh" ? "幻刃集卡 — 影之刃零粉丝抽卡图鉴" : "Phantom Cards — Phantom Blade Zero Fan Card Gacha";
  $("#hint").innerHTML = T.hint;
  $("#lang-btn").textContent = T.langBtn;
  const sort = $("#coll-sort");
  const sortKeys = ["sortNew", "sortRarity", "sortAtk", "sortDef", "sortName"];
  Array.from(sort.options).forEach((opt, i) => (opt.textContent = T[sortKeys[i]]));
  $("#how-title").textContent = T.howTitle;
  $("#how-list").innerHTML = T.howList.map((x) => "<li>" + x + "</li>").join("");
  $("#data-title").textContent = T.dataTitle;
  $("#data-body").textContent = T.dataBody;
  $("#credits-title").textContent = T.creditsTitle;
  $("#export-btn").textContent = T.export;
  $("#import-label").textContent = T.import;
  $("#reset-btn").textContent = T.reset;
  $("#foot").textContent = T.foot + " " + T.poolSources + ": Game8 · Fextralife · Epic · S-GAME · this site.";
}

/* ================= tabs & language ================= */
$$(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    $$(".tab").forEach((b) => b.classList.toggle("active", b === btn));
    $$(".panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + btn.dataset.tab));
    renderAll();
  });
});
$("#lang-btn").addEventListener("click", () => setLang(lang === "en" ? "zh" : "en"));

/* ================= card DOM ================= */
function cardNode(card, opts = {}) {
  const tier = card.r;
  const owned = save.coll[String(card.i)];
  const node = el("div", `card t${tier}` + (opts.small ? " small" : ""));
  node.dataset.id = card.i;
  const img = card.th
    ? `<div class="card-img" style="background-image:url('${card.th}')"></div>`
    : `<div class="card-img placeholder"><span>${escapeHtml(dispName(card).slice(0, 1))}</span></div>`;
  node.innerHTML = `
    ${img}
    <div class="card-veil"></div>
    <div class="card-tier">${TIERS[tier]}</div>
    ${opts.showCount && owned > 1 ? `<div class="card-count">×${owned}</div>` : ""}
    ${opts.isNew ? `<div class="card-new">${T.newCard}</div>` : ""}
    <div class="card-title">${escapeHtml(dispName(card))}</div>
    <div class="card-stats"><span class="atk">⚔ ${fmtNum(card.atk)}</span><span class="def">🛡 ${fmtNum(card.def)}</span></div>`;
  node.addEventListener("click", () => openCardModal(card, opts));
  return node;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

/* ================= card detail modal ================= */
function openCardModal(card, opts = {}) {
  closeModal();
  const inDeck = save.deck.map(String).includes(String(card.i));
  const m = el("div", "modal-back");
  const box = el("div", `modal card t${card.r}`);
  const srcLine = (card.src || []).map((k) => SRC_LABEL[k] || k).filter((v, i, a) => a.indexOf(v) === i).join(" · ");
  box.innerHTML = `
    ${card.th ? `<div class="modal-img" style="background-image:url('${card.th}')"></div>` : `<div class="modal-img placeholder"><span>${escapeHtml(dispName(card).slice(0, 1))}</span></div>`}
    <div class="modal-tier">${TIERS[card.r]}</div>
    <h3>${escapeHtml(dispName(card))}</h3>
    <p class="modal-extract">${escapeHtml(dispExtract(card))}</p>
    <div class="modal-stats">
      <span>⚔ ATK <b>${fmtNum(card.atk)}</b></span>
      <span>🛡 DEF <b>${fmtNum(card.def)}</b></span>
      <span>${lang === "zh" ? "类别" : "Type"} <b>${TAG_LABEL[lang][card.tag] || card.tag}</b></span>
      <span>${lang === "zh" ? "稀有度" : "Rarity"} <b>${TIERS[card.r]}</b></span>
    </div>
    <p class="modal-src">${T.sourceLabel}: ${escapeHtml(srcLine || "-")}${card.th ? " · " + T.artCredit : ""}</p>
    <div class="modal-actions">
      ${opts.deckable ? `<button class="mini-btn" data-act="deck">${inDeck ? T.removeFromDeck : T.addToDeck}</button>` : ""}
      ${card.u ? `<a class="mini-btn ${card.ga ? "" : "ghost"}" href="${siteHref(card.u)}">${(card.ga ? T.readGuide : T.guideHub) + " ↗"}</a>` : ""}
      <button class="mini-btn ghost" data-act="close">✕</button>
    </div>`;
  m.appendChild(box);
  m.addEventListener("click", (e) => {
    if (e.target === m) closeModal();
  });
  box.querySelector('[data-act="close"]').addEventListener("click", closeModal);
  const deckBtn = box.querySelector('[data-act="deck"]');
  if (deckBtn) {
    deckBtn.addEventListener("click", () => {
      const id = String(card.i);
      const idx = save.deck.map(String).indexOf(id);
      if (idx >= 0) {
        save.deck.splice(idx, 1);
        toast(T.removedDeck);
      } else {
        if (save.deck.length >= 5) return toast(T.deckFull);
        save.deck.push(card.i);
        toast(T.addedDeck);
      }
      persist();
      closeModal();
      renderDeck();
      renderCollection();
    });
  }
  $("#modal-root").appendChild(m);
}
function closeModal() {
  $("#modal-root").innerHTML = "";
}

/* ================= OPEN tab ================= */
function renderOpen() {
  regenPacks(save.packs, Date.now());
  $("#packs-count").textContent = `🎴 ${save.packs.count} / ${PACK_CAP}`;
  $("#top-packs").textContent = `🎴 ${save.packs.count}`;
  const toGold = GOLD_EVERY - (save.pity.totalPacks % GOLD_EVERY);
  const toRainbow = RAINBOW_EVERY - (save.pity.totalPacks % RAINBOW_EVERY);
  $("#pity-note").innerHTML = T.nextGold.replace("{g}", toGold).replace("{r}", toRainbow);
  $("#open-btn").disabled = save.packs.count <= 0;
  $("#open-btn").classList.toggle("disabled", save.packs.count <= 0);
}
setInterval(() => {
  regenPacks(save.packs, Date.now());
  const note = $("#regen-note");
  if (save.packs.count >= PACK_CAP) {
    note.textContent = T.full;
  } else {
    const ms = save.packs.lastTs + 60000 - Date.now();
    const s = Math.max(0, Math.ceil(ms / 1000));
    note.textContent = T.nextIn.replace("{t}", `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);
  }
  if ($("#tab-open").classList.contains("active")) {
    $("#packs-count").textContent = `🎴 ${save.packs.count} / ${PACK_CAP}`;
    $("#top-packs").textContent = `🎴 ${save.packs.count}`;
    $("#open-btn").disabled = save.packs.count <= 0;
    $("#open-btn").classList.toggle("disabled", save.packs.count <= 0);
  }
}, 1000);

$("#open-btn").addEventListener("click", openOnePack);
function openOnePack() {
  // Guard against double-dispatch (double-tap, replayed click events).
  if ($("#reveal-root").childElementCount > 0) return;
  regenPacks(save.packs, Date.now());
  if (save.packs.count <= 0) return;
  const today = todayStr();
  const isDailyFirst = save.lastPackDate !== today;
  const { type, cards } = openPack(pool, rng, save.pity, { isDailyFirst });
  save.packs.count -= 1;
  // Anchor the regen clock at spend time: prevents stale lastTs (e.g. timer
  // throttled in a background tab) from instantly refilling the spent pack.
  save.packs.lastTs = Date.now();
  save.lastPackDate = today;
  const results = applyPull(save, cards, Date.now());
  persist();
  renderOpen();
  showReveal(type, results);
  renderTopBar();
}

function showReveal(type, results) {
  const root = $("#reveal-root");
  root.innerHTML = "";
  const overlay = el("div", "reveal-back");
  const strip = el("div", "reveal-strip pack-" + type);
  const label = el("div", "reveal-label", type === "rainbow" ? T.packRainbow : type === "gold" ? T.packGold : type === "daily" ? T.packDaily : T.pack);
  const row = el("div", "reveal-row");
  results.forEach((r, i) => {
    const n = cardNode(r.card, { showCount: true, isNew: r.isNew, deckable: false });
    n.style.setProperty("--reveal-delay", i * 0.28 + "s");
    row.appendChild(n);
  });
  const done = el("button", "mini-btn", T.continue);
  done.addEventListener("click", () => (root.innerHTML = ""));
  overlay.append(label, row, done);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) root.innerHTML = "";
  });
  root.appendChild(overlay);
}

/* ================= COLLECTION tab ================= */
let collFilter = -1;
function buildTierFilter() {
  const box = $("#tier-filter");
  box.innerHTML = "";
  const all = el("button", "chip active", T.all);
  all.addEventListener("click", () => {
    collFilter = -1;
    $$("#tier-filter .chip").forEach((c) => c.classList.toggle("active", c === all));
    renderCollection();
  });
  box.appendChild(all);
  for (let t = TIERS.length - 1; t >= 0; t--) {
    const c = el("button", `chip t${t}`, TIERS[t]);
    c.addEventListener("click", () => {
      collFilter = t;
      $$("#tier-filter .chip").forEach((x) => x.classList.toggle("active", x === c));
      renderCollection();
    });
    box.appendChild(c);
  }
}
function renderCollection() {
  const comp = completion(save, pool);
  $("#completion-fill").style.width = (comp.pct * 100).toFixed(1) + "%";
  $("#completion-text").textContent = T.collected
    .replace("{o}", fmtNum(comp.owned))
    .replace("{t}", fmtNum(comp.total))
    .replace("{p}", (comp.pct * 100).toFixed(1));
  const ownedCards = Object.keys(save.coll)
    .map((id) => cardById(id))
    .filter(Boolean);
  const filtered = collFilter >= 0 ? ownedCards.filter((c) => c.r === collFilter) : ownedCards;
  const sort = $("#coll-sort").value;
  const sorted = filtered.slice().sort((a, b) => {
    if (sort === "rarity") return b.r - a.r || b.atk - a.atk;
    if (sort === "atk") return b.atk - a.atk;
    if (sort === "def") return b.def - a.def;
    if (sort === "name") return dispName(a).localeCompare(dispName(b));
    return (save.firstAt[String(b.i)] || 0) - (save.firstAt[String(a.i)] || 0);
  });
  const grid = $("#collection-grid");
  grid.innerHTML = "";
  sorted.forEach((c) => grid.appendChild(cardNode(c, { showCount: true, deckable: true })));
  $("#collection-empty").classList.toggle("hidden", sorted.length > 0);
  // Completion achievement → invite to claim the Legends 🎴 badge (once per save).
  if (comp.pct >= 1 && !save.completedAt) {
    save.completedAt = Date.now();
    persist();
    showModalPlain(
      T.completedTitle,
      `<p>${T.completedBody.replace("{n}", fmtNum(comp.total)).replace("{v}", DATA.meta.poolVersion || "1")}</p>`,
      [{ label: T.goLegends, href: siteHref("/legends") }]
    );
  }
  renderTopBar();
}
$("#coll-sort").addEventListener("change", renderCollection);

/* ================= deck & battle ================= */
function renderDeck() {
  const box = $("#deck-slots");
  box.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const id = save.deck[i];
    const card = id ? cardById(id) : null;
    if (card) {
      const n = cardNode(card, { deckable: true });
      n.addEventListener("click", () => openCardModal(card, { deckable: true }));
      box.appendChild(n);
    } else {
      box.appendChild(el("div", "card slot-empty", "<span>＋</span>"));
    }
  }
  $("#battle-record").textContent = T.record.replace("{w}", save.stats.battlesWon).replace("{l}", save.stats.battlesLost);
}
$("#autofill-deck").addEventListener("click", () => {
  const best = Object.keys(save.coll)
    .map((id) => cardById(id))
    .filter(Boolean)
    .sort((a, b) => b.atk + b.def - (a.atk + a.def))
    .slice(0, 5);
  save.deck = best.map((c) => c.i);
  persist();
  renderDeck();
  toast(T.autofillDone);
});
$("#clear-deck").addEventListener("click", () => {
  save.deck = [];
  persist();
  renderDeck();
});

let battling = false;
$("#battle-btn").addEventListener("click", () => {
  if (battling) return;
  const deck = save.deck.map(cardById).filter(Boolean);
  if (deck.length < 5) return toast(T.needDeck);
  const cpu = makeCpuDeck(pool, mulberry32((Date.now() ^ (Math.random() * 1e9)) >>> 0), deck);
  const result = battleSim(deck, cpu, mulberry32((Date.now() ^ (Math.random() * 1e9)) >>> 0));
  battling = true;
  renderBattleArena(deck, cpu, result);
});
function renderBattleArena(deck, cpu, result) {
  const arena = $("#battle-arena");
  const logBox = $("#battle-log");
  const resBox = $("#battle-result");
  arena.classList.remove("hidden");
  logBox.classList.remove("hidden");
  resBox.classList.add("hidden");
  $("#side-a-h").textContent = T.you;
  $("#side-b-h").textContent = T.cpu;
  const sideA = arena.querySelector("#side-a .battle-cards");
  const sideB = arena.querySelector("#side-b .battle-cards");
  sideA.innerHTML = "";
  sideB.innerHTML = "";
  result.a.forEach((u) => sideA.appendChild(battleUnit(u)));
  result.b.forEach((u) => sideB.appendChild(battleUnit(u)));
  logBox.innerHTML = "";
  const lines = result.log;
  let i = 0;
  const step = () => {
    const chunk = Math.max(1, Math.ceil(lines.length / 60));
    for (let k = 0; k < chunk && i < lines.length; k++, i++) {
      const L = lines[i];
      logBox.appendChild(el("div", "log-line " + L.side, `<b>${escapeHtml(dispName(L.u.card))}</b> ${T.hits} ${escapeHtml(dispName(L.t.card))} <b>${fmtNum(L.dmg)}</b>${L.hp === 0 ? T.ko : ""}`));
      logBox.scrollTop = logBox.scrollHeight;
    }
    if (i < lines.length) return setTimeout(step, 60);
    // finish
    const win = result.winner;
    resBox.classList.remove("hidden");
    resBox.className = "battle-result " + (win === "A" ? "win" : win === "B" ? "lose" : "draw");
    resBox.textContent = win === "A" ? T.win : win === "B" ? T.lose : T.draw;
    if (win === "A") save.stats.battlesWon++;
    else if (win === "B") save.stats.battlesLost++;
    persist();
    renderDeck();
    battling = false;
  };
  step();
}
function battleUnit(u) {
  const pct = Math.max(0, u.hp / u.maxHp);
  const n = el("div", `battle-unit t${u.card.r}` + (u.hp <= 0 ? " dead" : ""));
  n.innerHTML = `
    <div class="bu-name">${escapeHtml(dispName(u.card))}</div>
    <div class="bu-hp"><div class="bu-hp-fill" style="width:${(pct * 100).toFixed(0)}%"></div></div>
    <div class="bu-num">${fmtNum(Math.max(0, u.hp))} HP</div>`;
  return n;
}

/* ================= BOSS tab ================= */
function renderBoss() {
  const today = todayStr();
  if (save.boss.date !== today) {
    save.boss = { date: today, dmg: 0, won: false };
    persist();
  }
  const boss = bossForDate(pool, today);
  const dealt = save.boss.dmg;
  const remaining = Math.max(0, boss.hp - dealt);
  const view = $("#boss-view");
  view.innerHTML = "";
  const box = el("div", "boss-box");
  const head = el("div", "boss-head");
  head.appendChild(cardNode(boss.card, { deckable: false }));
  const info = el("div", "boss-info");
  info.innerHTML = `
    <h3>${escapeHtml(dispName(boss.card))}</h3>
    <p class="boss-sub">${T.dailyBoss} · ${today} · 🛡 ${T.defLabel} ${fmtNum(boss.def)}</p>
    <div class="boss-hp"><div class="boss-hp-bar"><div class="boss-hp-fill" style="width:${((remaining / boss.hp) * 100).toFixed(1)}%"></div></div>
    <div>${fmtNum(remaining)} / ${fmtNum(boss.hp)} ${T.hpRemain}</div></div>
    <p class="boss-sub">${T.yourDmg}: <b>${fmtNum(dealt)}</b>${save.boss.won ? " " + T.defeatedTag : ""}</p>`;
  head.appendChild(info);
  box.appendChild(head);
  if (save.boss.won) {
    box.appendChild(el("p", "boss-done", T.bossDone));
  } else {
    const btn = el("button", "primary-btn", T.attack);
    btn.addEventListener("click", bossFight);
    box.appendChild(btn);
    const needDeck = save.deck.map(cardById).filter(Boolean).length < 5;
    if (needDeck) {
      box.appendChild(el("p", "hint", T.needDeck));
    }
  }
  view.appendChild(box);
}
function bossFight() {
  const deck = save.deck.map(cardById).filter(Boolean);
  if (deck.length < 5) return toast(T.needDeck);
  const today = todayStr();
  const boss = bossForDate(pool, today);
  const atk = bossAttack(boss, deck, mulberry32((Date.now() ^ (Math.random() * 1e9)) >>> 0));
  save.boss.dmg += atk.total;
  const lines = atk.perCard.map((x) => `<div class="log-line A"><b>${escapeHtml(dispName(x.card))}</b> ${T.deals} <b>${fmtNum(x.dmg)}</b></div>`).join("");
  if (save.boss.dmg >= boss.hp && !save.boss.won) {
    save.boss.won = true;
    save.packs.count = Math.min(PACK_CAP, save.packs.count + 1);
    persist();
    renderBoss();
    renderOpen();
    toast(T.bossReward);
    showModalPlain(T.bossWinTitle, `<p>${T.bossWinBody.replace("{name}", escapeHtml(dispName(boss.card))).replace("{dmg}", fmtNum(save.boss.dmg))}</p><p>${T.rewardPack}</p>${lines}`);
  } else {
    persist();
    renderBoss();
    showModalPlain(T.dmgTitle, `<p>${T.dmgTotal.replace("{t}", fmtNum(atk.total)).replace("{left}", fmtNum(boss.hp - save.boss.dmg))}</p>${lines}`);
  }
}
function showModalPlain(title, html, extraLinks = []) {
  closeModal();
  const m = el("div", "modal-back");
  const box = el("div", "modal");
  box.innerHTML = `<h3>${title}</h3>${html}<div class="modal-actions"></div>`;
  const actions = box.querySelector(".modal-actions");
  extraLinks.forEach((l) => {
    const a = el("a", "mini-btn", l.label);
    a.href = l.href;
    actions.appendChild(a);
  });
  const close = el("button", "mini-btn ghost", "✕");
  close.addEventListener("click", closeModal);
  actions.appendChild(close);
  m.appendChild(box);
  m.addEventListener("click", (e) => {
    if (e.target === m) closeModal();
  });
  $("#modal-root").appendChild(m);
}

/* ================= ABOUT tab: backup / stats / license ================= */
$("#export-btn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(save)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `pbz-cards-backup-${todayStr()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});
$("#import-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const raw = JSON.parse(await file.text());
    const v = validateSave(raw, pool);
    if (!v.ok) throw new Error(v.error);
    save = v.save;
    persist();
    renderAll();
    toast(T.imported.replace("{n}", fmtNum(Object.keys(save.coll).length)));
  } catch (err) {
    toast(T.importBad.replace("{e}", err.message));
  }
});
$("#reset-btn").addEventListener("click", () => {
  if (!confirm(T.confirmReset)) return;
  save = newSave(Date.now());
  persist();
  renderAll();
  toast(T.resetDone);
});
function renderAbout() {
  const s = save.stats;
  $("#stats-box").innerHTML = `
    <div>${T.statPacks}: <b>${fmtNum(s.packsOpened)}</b></div>
    <div>${T.statCards}: <b>${fmtNum(s.cardsPulled)}</b></div>
    <div>${T.statBattles}: <b>${s.battlesWon} / ${s.battlesLost}</b></div>
    <div>${T.poolLine.replace("{n}", fmtNum(pool.size)).replace("{v}", DATA.meta.poolVersion || "1").replace("{d}", DATA.meta.built)}</div>`;
  $("#license-text").textContent = DATA.meta.license || "";
}

/* ================= topbar & renderAll ================= */
function renderTopBar() {
  const comp = completion(save, pool);
  $("#top-owned").textContent = `📦 ${fmtNum(comp.owned)}`;
}
function renderAll() {
  regenPacks(save.packs, Date.now());
  renderOpen();
  renderCollection();
  renderDeck();
  renderBoss();
  renderAbout();
  renderTopBar();
}

applyStaticI18n();
buildTierFilter();
renderAll();
