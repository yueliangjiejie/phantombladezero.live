/**
 * Regenerates src/config/trophies-data.ts from the two trophy-list mdx tables.
 *
 *   node scripts/gen-trophies-data.mjs
 *
 * Why both files: the Chinese table splits cleanly into 白金/金/银/铜, while the
 * English one merges the tail of Silver with Bronze into a single section. The
 * tier is therefore resolved from the zh headings, with two fallbacks for rows
 * that only appear in the English file:
 *   1. an explicit "(Silver)" / "(Bronze)" suffix on the trophy name
 *   2. the "7 missable trophies in detail" list, which states each tier
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const EN = 'content/guides/guide/trophies-and-achievements.mdx';
const ZH = 'content/guides/guide/trophies-and-achievements.zh.mdx';
const OUT = 'src/config/trophies-data.ts';

const TIERS = {
  Platinum: 'Platinum',
  Gold: 'Gold',
  Silver: 'Silver',
  Bronze: 'Bronze',
  白金: 'Platinum',
  金: 'Gold',
  银: 'Silver',
  铜: 'Bronze',
};

/** Strips the markers this site uses inside the trophy name column. */
function cleanName(raw) {
  return raw
    .replace(
      /[（(]\s*(missable|可错过|Bronze|Silver|Gold|Platinum|铜|银|金|白金)\s*[)）]/gi,
      ''
    )
    .replace(/\s+/g, ' ')
    .trim();
}

/** Strips markdown links down to their label so rows render as plain text. */
function stripLinks(s) {
  return s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function readRows(file) {
  const lines = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
  const rows = [];
  let section = null;
  for (const line of lines) {
    const heading = line.match(/^###\s+(.+)$/);
    if (heading) {
      section = heading[1].trim();
      continue;
    }
    if (/^##\s/.test(line)) {
      section = null;
      continue;
    }
    if (!section) continue;
    const cells = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|\s*$/);
    if (!cells) continue;
    if (/^奖杯$|^Trophy$/i.test(cells[1])) continue;
    // Separator rows such as |---|---|
    if (/^:?-{3,}:?$/.test(cells[1]) || /^:?-{3,}:?$/.test(cells[2])) continue;
    rows.push({ raw: cells[1], desc: cells[2], section });
  }
  return rows;
}

/** Tier stated in the "7 missable trophies in detail" bullets: **Name (Gold):** */
function readDeclaredTiers(file) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const declared = new Map();
  const pattern =
    /- \*\*(.+?)\s*[（(](Platinum|Gold|Silver|Bronze)[)）]\s*[:：]?\*\*/g;
  let m;
  while ((m = pattern.exec(text))) declared.set(cleanName(m[1]), m[2]);
  return declared;
}

const enRows = readRows(EN);
const zhRows = readRows(ZH);
const declared = readDeclaredTiers(EN);

const zhByName = new Map();
for (const row of zhRows) {
  const name = cleanName(row.raw);
  if (zhByName.has(name)) throw new Error(`duplicate zh trophy: ${name}`);
  zhByName.set(name, row);
}

const enByName = new Map();
for (const row of enRows) {
  const name = cleanName(row.raw);
  if (enByName.has(name)) throw new Error(`duplicate en trophy: ${name}`);
  enByName.set(name, row);
}

if (enByName.size !== zhByName.size) {
  const onlyEn = [...enByName.keys()].filter((k) => !zhByName.has(k));
  const onlyZh = [...zhByName.keys()].filter((k) => !enByName.has(k));
  throw new Error(
    `trophy name mismatch (en ${enByName.size} vs zh ${zhByName.size})` +
      `\nonly en: ${onlyEn.join(' | ') || '-'}\nonly zh: ${onlyZh.join(' | ') || '-'}`
  );
}

function resolveTier(enRow, raw) {
  // zh headings are unambiguous, so prefer them when the row exists there.
  const zhRow = zhByName.get(cleanName(raw));
  if (zhRow && TIERS[zhRow.section]) return TIERS[zhRow.section];

  const suffix = raw.match(/[（(](Platinum|Gold|Silver|Bronze)[)）]/);
  if (suffix) return suffix[1];

  const fallback = declared.get(cleanName(raw));
  if (fallback) return fallback;

  throw new Error(
    `cannot resolve tier for: ${raw} (section: ${enRow.section})`
  );
}

const trophies = [...enByName.entries()].map(([name, enRow]) => {
  const zhRow = zhByName.get(name);
  const missable =
    /missable|可错过/i.test(enRow.raw) || /missable|可错过/i.test(zhRow.raw);
  return {
    name,
    tier: resolveTier(enRow, enRow.raw),
    missable,
    en: stripLinks(enRow.desc),
    zh: stripLinks(zhRow.desc),
  };
});

const order = ['Platinum', 'Gold', 'Silver', 'Bronze'];
trophies.sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier));

const missableCount = trophies.filter((t) => t.missable).length;
const perTier = order
  .map((t) => `${t}:${trophies.filter((x) => x.tier === t).length}`)
  .join(' ');

const esc = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const lines = trophies
  .map(
    (t) =>
      `  { name: '${esc(t.name)}', tier: '${t.tier}', missable: ${
        t.missable
      }, en: '${esc(t.en)}', zh: '${esc(t.zh)}' },`
  )
  .join('\n');

const output = `export type TrophyTier = 'Platinum' | 'Gold' | 'Silver' | 'Bronze';

export type Trophy = {
  name: string;
  tier: TrophyTier;
  /** Missable: no free-roam cleanup after the point of no return. */
  missable: boolean;
  en: string;
  zh: string;
};

/**
 * Generated by scripts/gen-trophies-data.mjs from the trophy-list mdx tables.
 * Edit those tables, then re-run the script; do not hand-edit this file.
 */
// prettier-ignore
export const TROPHIES: Trophy[] = [
${lines}
];

export const TROPHY_TOTAL = TROPHIES.length;

export const TROPHY_TIER_ORDER: TrophyTier[] = [
  'Platinum',
  'Gold',
  'Silver',
  'Bronze',
];

export const TROPHY_TIER_LABEL: Record<TrophyTier, { en: string; zh: string }> =
  {
    Platinum: { en: 'Platinum', zh: '白金' },
    Gold: { en: 'Gold', zh: '金' },
    Silver: { en: 'Silver', zh: '银' },
    Bronze: { en: 'Bronze', zh: '铜' },
  };
`;

fs.writeFileSync(path.join(ROOT, OUT), output);
console.log(
  `${OUT}: ${trophies.length} trophies (${perTier}), ${missableCount} missable`
);
