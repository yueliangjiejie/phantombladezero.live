// Compare rendered pages, not source files. CSS and interactive controls can evolve.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const root = '.next/server/app';
const digest = (value) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 20);
const rendered = {};
for (const file of readdirSync(root, { recursive: true }).sort()) {
  if (!file.endsWith('.html') || file.startsWith('_')) continue;
  const html = readFileSync(root + '/' + file, 'utf8').replace(
    /<script\b[^>]*>[\s\S]*?<\/script>/gi,
    ''
  );
  const fields = {
    title: html.match(/<title>[^<]*<\/title>/gi) || [],
    description: html.match(/<meta name="description"[^>]*>/gi) || [],
    canonical: html.match(/<link rel="canonical"[^>]*>/gi) || [],
    robots: html.match(/<meta name="robots"[^>]*>/gi) || [],
    languages: (
      html.match(/<link rel="alternate" hrefLang=[^>]*>/gi) || []
    ).sort(),
    h1: (html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || []).map((x) =>
      x
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    ),
  };
  rendered[file] = fields;
}
const snapshot = Object.fromEntries(
  Object.entries(rendered).map(([file, fields]) => [file, digest(fields)])
);
if (process.argv[2] === '--snapshot') {
  console.log(JSON.stringify(snapshot, null, 2));
  process.exit(0);
}
const baseline = JSON.parse(readFileSync('scripts/seo-baseline.json', 'utf8'));
const additions = JSON.parse(
  readFileSync('scripts/seo-additions.json', 'utf8')
);
const errors = [];
if (process.env.SEO_PREVIOUS) {
  const previous = JSON.parse(readFileSync(process.env.SEO_PREVIOUS, 'utf8'));
  for (const [file, entry] of Object.entries(previous)) {
    if (JSON.stringify(additions[file]) !== JSON.stringify(entry))
      errors.push('Locked addition changed: ' + file);
  }
  const fresh = Object.keys(additions).filter((file) => !previous[file]);
  const today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
  if (fresh.length > 1 || fresh.some((file) => additions[file].day !== today))
    errors.push('One new page per Beijing day, dated today');
}
const dates = new Set();
for (const [file, item] of Object.entries(additions)) {
  const f = rendered[file];
  if (
    baseline[file] ||
    !item.query?.trim() ||
    !item.source?.trim() ||
    !item.indexProof?.trim() ||
    !/^\d{4}-\d\d-\d\d$/.test(item.day) ||
    item.day < '2026-12-26' ||
    dates.has(item.day)
  )
    errors.push('Invalid search evidence or duplicate day: ' + file);
  dates.add(item.day);
  if (
    !f ||
    f.title.length !== 1 ||
    f.description.length !== 1 ||
    f.canonical.length !== 1 ||
    f.h1.length !== 1 ||
    !f.h1[0] ||
    /noindex/i.test(f.robots.join())
  )
    errors.push('Invalid new page: ' + file);
  baseline[file] = item.hash;
}
for (const file of new Set([
  ...Object.keys(baseline),
  ...Object.keys(snapshot),
])) {
  if (!snapshot[file]) errors.push('Missing page: ' + file);
  else if (!baseline[file])
    errors.push('Unregistered new page: ' + file + ' ' + snapshot[file]);
  else if (snapshot[file] !== baseline[file])
    errors.push('Protected SEO changed: ' + file);
}
if (!Object.keys(baseline).length || errors.length)
  throw new Error('SEO lock failed\n' + errors.join('\n'));
console.log('SEO lock passed:', Object.keys(snapshot).length, 'pages');
