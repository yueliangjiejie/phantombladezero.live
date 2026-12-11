import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

import { envConfigs } from '../src/config';
import { siteAssets } from '../src/config/assets';
import { gameConfig } from '../src/config/game';
import { GUIDE_CATEGORIES, GUIDE_CATEGORY_ICONS } from '../src/config/guides';
import { getAllGuides } from '../src/config/guides-content';
import { HOME_BLOCKS, HOME_BLOCKS_I18N } from '../src/config/homepage';
import {
  defaultLocale,
  locales,
  supportedLocaleCodes,
} from '../src/config/locale';
import { readCommonMessages } from '../src/config/locale/message-schema';
import {
  assertI18nWiring,
  localeOfFile,
  stripLocaleSuffix,
} from '../src/config/locale/wiring';
import {
  LOCALIZED_GUIDE_PATHS,
  LOCALIZED_UTILITY_SLUGS,
  NEWS_LOCALES,
  NEWS_SLUGS,
  START_GUIDE_PATH,
} from '../src/config/news-locales';
import { uiRecipe, validateUIRecipe } from '../src/config/ui';
import siteManifest from '../src/generated/site-manifest.json';
import contract from '../template-contract.json';

const root = process.cwd();
const errors: string[] = [];
let checks = 0;

function scanGuideFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const filePath = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...scanGuideFiles(filePath));
    else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
      files.push(filePath);
    }
  }
  return files;
}

function check(condition: unknown, message: string): void {
  checks += 1;
  if (!condition) errors.push(message);
}

function validEditorialDates(data: Record<string, unknown>): boolean {
  return (
    typeof data.date === 'string' &&
    typeof data.lastModified === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.date) &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.lastModified) &&
    data.lastModified >= data.date
  );
}

function read(relative: string): string {
  return fs.readFileSync(path.join(root, relative), 'utf8');
}

function publicFile(urlPath: string): string | null {
  // urlPath can originate from hrefs extracted out of MDX content — keep the
  // resolved path inside public/ so a `../` style href can't walk out.
  const full = path.join(root, 'public', urlPath.replace(/^\/+/, ''));
  const rel = path.relative(path.join(root, 'public'), full);
  if (rel.startsWith(`..${path.sep}`) || rel === '..' || path.isAbsolute(rel)) {
    return null; // callers treat null as "asset missing"
  }
  return full;
}

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(',')}]`;
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).sort(
      ([left], [right]) => left.localeCompare(right)
    );
    return `{${entries
      .map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

function jsonSha256(value: unknown): string {
  return createHash('sha256').update(canonicalJson(value)).digest('hex');
}

check(
  contract.schemaVersion === 1,
  'template contract schemaVersion must equal 1'
);
check(
  siteManifest.templateContractVersion === contract.templateContractVersion,
  'site manifest and template contract versions differ'
);
check(
  siteManifest.templateContractSha256 === jsonSha256(contract),
  'site manifest template contract hash drift'
);
for (const capability of siteManifest.requiredCapabilities) {
  check(
    contract.capabilities.includes(capability),
    `site requires unsupported capability: ${capability}`
  );
}
const expectedManagedFiles = [
  ...new Set(
    contract.managedFiles.flatMap((pattern) =>
      pattern.includes('*')
        ? locales.map((locale) => pattern.replace('*', locale))
        : [pattern]
    )
  ),
].sort();
check(
  JSON.stringify(siteManifest.managedFiles) ===
    JSON.stringify(expectedManagedFiles),
  'site manifest managed files differ from template contract'
);
for (const relative of expectedManagedFiles) {
  check(
    fs.existsSync(path.join(root, relative)),
    `managed file is missing: ${relative}`
  );
}
check(locales.includes(defaultLocale), 'default locale must be active');
check(
  contract.supported.defaultLocales.includes(defaultLocale),
  'default locale is unsupported by the template contract'
);
check(
  defaultLocale === siteManifest.defaultLocale,
  'generated default locale drift'
);
check(
  JSON.stringify(locales) === JSON.stringify(siteManifest.locales),
  'generated active locale list drift'
);
for (const locale of locales) {
  check(
    supportedLocaleCodes.includes(
      locale as (typeof supportedLocaleCodes)[number]
    ),
    `unsupported active locale: ${locale}`
  );
  try {
    readCommonMessages(
      path.join(root, 'src/config/locale/messages', locale, 'common.json')
    );
    checks += 1;
  } catch (error) {
    errors.push(error instanceof Error ? error.message : String(error));
  }
}

check(
  !/^https?:\/\//.test(gameConfig.domain),
  'gameConfig.domain must not include a scheme'
);
check(
  gameConfig.origin === `https://${gameConfig.domain}`,
  'gameConfig.origin must derive from domain'
);
check(
  /^\d{4}-\d{2}-\d{2}$/.test(gameConfig.eaLaunchDate),
  'release date must use YYYY-MM-DD'
);
check(
  new Set(gameConfig.nav.map((item) => item.href)).size ===
    gameConfig.nav.length,
  'navigation hrefs must be unique'
);
check(
  new Set(GUIDE_CATEGORIES.map((category) => category.slug)).size ===
    GUIDE_CATEGORIES.length,
  'guide category slugs must be unique'
);
check(
  JSON.stringify(Object.keys(GUIDE_CATEGORY_ICONS).sort()) ===
    JSON.stringify([...contract.supported.categoryIcons].sort()),
  'guide category icon registry differs from template contract'
);

const categorySlugs = new Set(
  GUIDE_CATEGORIES.map((category) => category.slug)
);
for (const item of gameConfig.nav) {
  const match = item.href.match(/^\/guides\/([^/]+)$/);
  if (match)
    check(
      categorySlugs.has(match[1]),
      `navigation targets unknown category: ${item.href}`
    );
}

const contentRoot = path.join(root, 'content/guides');
try {
  assertI18nWiring(scanGuideFiles(contentRoot));
  checks += 1;
} catch (error) {
  errors.push(error instanceof Error ? error.message : String(error));
}
if (fs.existsSync(contentRoot)) {
  for (const entry of fs.readdirSync(contentRoot, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      const categoryDir = path.join(contentRoot, entry.name);
      const hasPublishedFiles = fs
        .readdirSync(categoryDir)
        .some((name) => name.endsWith('.md') || name.endsWith('.mdx'));
      if (hasPublishedFiles) {
        check(
          categorySlugs.has(entry.name),
          `content directory is not registered: ${entry.name}`
        );
      }
    }
  }
}
const guidesByLocale = new Map(
  locales.map((locale) => [locale, getAllGuides(locale)] as const)
);
const defaultGuides = guidesByLocale.get(defaultLocale) ?? [];
for (const locale of locales.filter((code) => code !== defaultLocale)) {
  for (const guide of defaultGuides) {
    check(
      fs.existsSync(path.join(contentRoot, `${guide.slug}.${locale}.mdx`)),
      `${locale} guide falls back to English: ${guide.href}`
    );
  }
}
for (const item of gameConfig.nav) {
  const match = item.href.match(/^\/guides\/([^/]+)$/);
  if (match) {
    check(
      defaultGuides.some((guide) => guide.category === match[1]),
      `navigation category has no published guides: ${match[1]}`
    );
  }
}

const knownRoutes = new Set([
  '/',
  '/guides',
  '/about',
  '/contact',
  '/faq',
  // Fumadocs docs section pages linked from guide bodies (content/docs/*):
  // the official-sources reference is the official-facts home the sourced
  // length guide links back to.
  '/docs/official-sources',
  '/database',
  '/privacy-policy',
  '/system-requirements',
  '/terms-of-service',
  '/troubleshooting',
  // index,follow static pages outside content/guides (also listed in sitemap.ts)
  '/support',
  '/bug-report',
  ...GUIDE_CATEGORIES.map((category) => `/guides/${category.slug}`),
  ...defaultGuides.map((guide) => guide.href),
]);
function isPublishedInternationalRoute(locale: string, href: string): boolean {
  return (
    href === `/${locale}` ||
    href === `/${locale}/about` ||
    href === `/${locale}/contact` ||
    href === `/${locale}/guides/bosses` ||
    Object.values(LOCALIZED_GUIDE_PATHS).some(
      (guidePath) => href === `/${locale}${guidePath}`
    ) ||
    // Russian-only static route (src/app/ru/guides/triple-threat): it is
    // deliberately NOT in LOCALIZED_GUIDE_PATHS — that registry feeds the
    // locale-agnostic sitemap/hreflang machinery for every NEWS_LOCALE and
    // would emit routes for locales whose MDX does not exist. Recognize the
    // published page here so cross-links from other localized guides pass
    // instead of failing as "unavailable or unlabelled".
    (locale === 'ru' && href === '/ru/guides/triple-threat') ||
    NEWS_SLUGS.some((slug) => href === `/${locale}/guides/news/${slug}`)
  );
}
const guideInboundLinks = new Map(
  locales.map((locale) => [
    locale,
    new Map(defaultGuides.map((guide) => [guide.href, 0])),
  ])
);
for (const file of scanGuideFiles(contentRoot)) {
  const relative = path.relative(contentRoot, file).replace(/\\/g, '/');
  const locale = localeOfFile(file);
  const extension = path.extname(relative);
  const sourceRoute = `/guides/${path.posix.join(path.posix.dirname(relative), stripLocaleSuffix(path.posix.basename(relative, extension)))}`;
  const source = fs.readFileSync(file, 'utf8');
  for (const match of source.matchAll(/\]\((\/[^)\s]+)(?:\s+[^)]*)?\)/g)) {
    const href = match[1].split(/[?#]/, 1)[0];
    const prefix = `/${locale}`;
    const hasLocalePrefix =
      locale !== defaultLocale &&
      (href === prefix || href.startsWith(`${prefix}/`));
    const route = hasLocalePrefix ? href.slice(prefix.length) || '/' : href;
    check(
      locale === defaultLocale
        ? !supportedLocaleCodes.some(
            (code) =>
              code !== defaultLocale &&
              (href === `/${code}` || href.startsWith(`/${code}/`))
          )
        : hasLocalePrefix,
      `${relative} links to the wrong locale: ${href}`
    );
    check(
      knownRoutes.has(route),
      `${relative} links to an unknown route: ${href}`
    );
    if (route !== sourceRoute) {
      const inbound = guideInboundLinks.get(locale);
      if (inbound?.has(route))
        inbound.set(route, (inbound.get(route) ?? 0) + 1);
    }
  }
}
const draftRoot = path.join(root, 'content/translation-drafts');
for (const file of scanGuideFiles(draftRoot)) {
  const relative = path.relative(draftRoot, file).replace(/\\/g, '/');
  const [locale, ...slugParts] = relative
    .replace(/\.(?:md|mdx)$/, '')
    .split('/');
  const slug = slugParts.join('/');
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  check(
    supportedLocaleCodes.includes(
      locale as (typeof supportedLocaleCodes)[number]
    ) && locale !== defaultLocale,
    `translation draft has unsupported locale: ${relative}`
  );
  check(
    fs.existsSync(path.join(contentRoot, `${slug}.mdx`)),
    `translation draft has no English article: ${relative}`
  );
  for (const key of ['title', 'description', 'date', 'lastModified', 'badge']) {
    check(
      typeof data[key] === 'string' && data[key].trim().length > 0,
      `translation draft is missing ${key}: ${relative}`
    );
  }
  check(
    Array.isArray(data.relatedGuides) &&
      data.relatedGuides.length > 0 &&
      data.relatedGuides.every(
        (related: unknown) =>
          typeof related === 'string' &&
          fs.existsSync(path.join(contentRoot, `${related}.mdx`))
      ),
    `translation draft has invalid relatedGuides: ${relative}`
  );
  check(
    content.trim().length > 200,
    `translation draft has no article body: ${relative}`
  );
  for (const match of content.matchAll(/\]\((\/[^)\s]+)(?:\s+[^)]*)?\)/g)) {
    const href = match[1].split(/[?#]/, 1)[0];
    const prefix = `/${locale}`;
    const route =
      href === prefix
        ? '/'
        : href.startsWith(`${prefix}/`)
          ? href.slice(prefix.length)
          : '';
    check(
      Boolean(route),
      `translation draft links to another locale: ${relative} → ${href}`
    );
    if (route)
      check(
        knownRoutes.has(route),
        `translation draft links to unknown route: ${relative} → ${href}`
      );
  }
}
for (const locale of NEWS_LOCALES) {
  for (const slug of NEWS_SLUGS) {
    const relative = `content/localized-news/${locale}/${slug}.mdx`;
    const file = path.join(root, relative);
    check(
      fs.existsSync(file),
      `published news translation missing: ${relative}`
    );
    if (!fs.existsSync(file)) continue;
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));
    for (const key of ['title', 'description', 'badge']) {
      check(
        typeof data[key] === 'string' && data[key].trim().length > 0,
        `published news translation missing ${key}: ${relative}`
      );
    }
    check(
      validEditorialDates(data),
      `published news translation has wrong publication date: ${relative}`
    );
    check(
      content.trim().length > 500,
      `published news translation has too little content: ${relative}`
    );
    check(
      /https:\/\/(?:pbz\.s-game\.com|store\.steampowered\.com\/news\/app\/4115450)/.test(
        content
      ),
      `published news translation lacks an original source: ${relative}`
    );
    for (const match of content.matchAll(/\[([^\]]+)\]\((\/[^)\s]+)\)/g)) {
      const [, label, href] = match;
      const localPrefix = `/${locale}/guides/news/`;
      if (href.startsWith(localPrefix)) {
        check(
          NEWS_SLUGS.some((newsSlug) => href === `${localPrefix}${newsSlug}`),
          `published news translation links to an unavailable page: ${relative} → ${href}`
        );
      } else if (href === `/${locale}${START_GUIDE_PATH}`) {
        continue;
      } else {
        check(
          knownRoutes.has(href) &&
            /Englisch|inglés|inglês|английском/.test(label),
          `published news translation links to an unlabelled or unavailable English page: ${relative} → ${href}`
        );
      }
    }
  }
}
for (const locale of NEWS_LOCALES) {
  const relative = `content/localized-guides/${locale}/getting-started.mdx`;
  const file = path.join(root, relative);
  check(
    fs.existsSync(file),
    `published guide translation missing: ${relative}`
  );
  if (!fs.existsSync(file)) continue;
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  for (const key of ['title', 'description', 'badge']) {
    check(
      typeof data[key] === 'string' && data[key].trim().length > 0,
      `published guide translation missing ${key}: ${relative}`
    );
  }
  check(
    validEditorialDates(data),
    `published guide translation has wrong publication date: ${relative}`
  );
  check(
    content.trim().length > 1500 &&
      content.includes(
        `https://pbz.s-game.com/${({ de: 'de-DE', es: 'es-ES', pt: 'pt-BR', ru: 'ru-RU' } as const)[locale]}/`
      ),
    `published guide translation lacks substantial localized official sources: ${relative}`
  );
  for (const match of content.matchAll(/\[([^\]]+)\]\((\/[^)\s]+)\)/g)) {
    const [, label, href] = match;
    check(
      isPublishedInternationalRoute(locale, href) ||
        (knownRoutes.has(href) &&
          /Englisch|inglés|inglês|английском/.test(label)),
      `published guide translation links to unavailable or unlabelled English page: ${relative} → ${href}`
    );
  }
}
for (const locale of NEWS_LOCALES) {
  const relative = `content/localized-guides/${locale}/complete-guide.mdx`;
  const file = path.join(root, relative);
  check(
    fs.existsSync(file),
    `published pillar translation missing: ${relative}`
  );
  if (!fs.existsSync(file)) continue;
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  for (const key of ['title', 'description', 'badge']) {
    check(
      typeof data[key] === 'string' && data[key].trim().length > 0,
      `published pillar translation missing ${key}: ${relative}`
    );
  }
  check(
    validEditorialDates(data),
    `published pillar translation has wrong publication date: ${relative}`
  );
  check(
    content.trim().length > 2500 &&
      content.includes(`/${locale}/guides/guide/getting-started`),
    `published pillar translation lacks a localized reading path: ${relative}`
  );
  for (const match of content.matchAll(/\[([^\]]+)\]\((\/[^)\s]+)\)/g)) {
    const [, label, href] = match;
    check(
      isPublishedInternationalRoute(locale, href) ||
        (knownRoutes.has(href) &&
          /Englisch|inglés|inglês|английском/.test(label)),
      `published pillar translation links to unavailable or unlabelled English page: ${relative} → ${href}`
    );
  }
}
for (const locale of NEWS_LOCALES) {
  for (const [slug, officialSlug] of [
    ['weapons-and-shadow-armaments', 'first-gameplay-trailer'],
    ['seven-star-sword-formation', 'year-of-the-snake-trailer'],
  ] as const) {
    const relative = `content/localized-guides/${locale}/${slug}.mdx`;
    const file = path.join(root, relative);
    check(
      fs.existsSync(file),
      `published guide translation missing: ${relative}`
    );
    if (!fs.existsSync(file)) continue;
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));
    for (const key of ['title', 'description', 'badge']) {
      check(
        typeof data[key] === 'string' && data[key].trim().length > 0,
        `published guide translation missing ${key}: ${relative}`
      );
    }
    check(
      validEditorialDates(data),
      `published guide translation has wrong publication date: ${relative}`
    );
    const officialLocale = (
      {
        de: 'de-DE',
        es: 'es-ES',
        pt: 'pt-BR',
        ru: 'ru-RU',
      } as const
    )[locale];
    check(
      content.trim().length > 1000 &&
        content.includes(
          `https://pbz.s-game.com/${officialLocale}/news/${officialSlug}/`
        ) &&
        content.includes(`/${locale}/guides/guide/complete-guide`),
      `published guide translation lacks substantial source or local link: ${relative}`
    );
    for (const match of content.matchAll(/\[[^\]]+\]\((\/[^)\s]+)\)/g)) {
      const href = match[1];
      check(
        Object.values(LOCALIZED_GUIDE_PATHS).some(
          (guidePath) => href === `/${locale}${guidePath}`
        ),
        `published guide translation links to unavailable page: ${relative} → ${href}`
      );
    }
  }
}
for (const locale of NEWS_LOCALES) {
  for (const slug of ['game-overview', 'deluxe-edition-upgrade'] as const) {
    const relative = `content/localized-guides/${locale}/${slug}.mdx`;
    const file = path.join(root, relative);
    check(
      fs.existsSync(file),
      `published guide translation missing: ${relative}`
    );
    if (!fs.existsSync(file)) continue;
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));
    for (const key of ['title', 'description', 'badge']) {
      check(
        typeof data[key] === 'string' && data[key].trim().length > 0,
        `published guide translation missing ${key}: ${relative}`
      );
    }
    const officialLocale = (
      {
        de: 'de-DE',
        es: 'es-ES',
        pt: 'pt-BR',
        ru: 'ru-RU',
      } as const
    )[locale];
    check(
      validEditorialDates(data) &&
        content.trim().length > 1200 &&
        content.includes(`https://pbz.s-game.com/${officialLocale}/`) &&
        content.includes(`/${locale}/guides/guide/complete-guide`) &&
        (slug !== 'deluxe-edition-upgrade' ||
          content.includes('https://store.steampowered.com/app/5041150/')),
      `published guide translation lacks date, source or local path: ${relative}`
    );
    for (const match of content.matchAll(/\[[^\]]+\]\((\/[^)\s]+)\)/g)) {
      const href = match[1];
      check(
        Object.values(LOCALIZED_GUIDE_PATHS).some(
          (guidePath) => href === `/${locale}${guidePath}`
        ),
        `published guide translation links to unavailable page: ${relative} → ${href}`
      );
    }
  }
}
for (const locale of NEWS_LOCALES) {
  for (const slug of [
    'first-week-combat-guide',
    'gold-masked-one',
    'hua-deathly-betrothed',
    'three-faced-puppet',
    'controller-and-display-options',
    'key-art',
  ] as const) {
    const relative = `content/localized-guides/${locale}/${slug}.mdx`;
    const file = path.join(root, relative);
    check(
      fs.existsSync(file),
      `published guide translation missing: ${relative}`
    );
    if (!fs.existsSync(file)) continue;
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));
    for (const key of ['title', 'description', 'badge']) {
      check(
        typeof data[key] === 'string' && data[key].trim().length > 0,
        `published guide translation missing ${key}: ${relative}`
      );
    }
    check(
      validEditorialDates(data) &&
        content.trim().length > 1000 &&
        content.includes(`/${locale}/guides/guide/complete-guide`) &&
        /https:\/\/(?:pbz\.s-game\.com|www\.pcgamer\.com|store\.steampowered\.com\/news\/app\/4115450)/.test(
          content
        ),
      `published guide translation lacks date, substantial body, local path or source: ${relative}`
    );
    for (const match of content.matchAll(/\[([^\]]+)\]\((\/[^)\s]+)\)/g)) {
      const [, label, href] = match;
      check(
        isPublishedInternationalRoute(locale, href) ||
          (knownRoutes.has(href) &&
            /Englisch|inglés|inglês|английском/.test(label)),
        `published guide translation links to unavailable or unlabelled page: ${relative} → ${href}`
      );
    }
  }
}
for (const locale of NEWS_LOCALES) {
  for (const slug of LOCALIZED_UTILITY_SLUGS) {
    const relative = `content/localized-guides/${locale}/${slug}.mdx`;
    const file = path.join(root, relative);
    check(fs.existsSync(file), `localized utility page missing: ${relative}`);
    if (!fs.existsSync(file)) continue;
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));
    check(
      ['title', 'description', 'badge'].every(
        (key) => typeof data[key] === 'string' && data[key].trim().length > 0
      ) && validEditorialDates(data),
      `localized utility metadata incomplete: ${relative}`
    );
    check(
      content.trim().length > 700 &&
        content.includes('https://pbz.s-game.com/'),
      `localized utility lacks substantive sourced content: ${relative}`
    );
    for (const match of content.matchAll(/\[([^\]]+)\]\((\/[^)\s]+)\)/g)) {
      const [, label, href] = match;
      check(
        isPublishedInternationalRoute(locale, href) ||
          (knownRoutes.has(href) &&
            /Englisch|inglés|inglês|английском/.test(label)),
        `localized utility links to unavailable or unlabelled page: ${relative} → ${href}`
      );
    }
  }
}
for (const [locale, inbound] of guideInboundLinks) {
  for (const [route, count] of inbound) {
    check(
      count > 0,
      `${locale} guide has no contextual inbound link: ${route}`
    );
  }
}
function blockHrefs(block: (typeof HOME_BLOCKS)[number]): string[] {
  switch (block.type) {
    case 'hero':
    case 'final-cta':
      return block.ctas.map((cta) => cta.href);
    case 'start-cards':
      return block.items.map((item) => item.href);
    case 'about':
      return block.cta ? [block.cta.href] : [];
    case 'code-cards':
    case 'tier-grid':
    case 'step-by-step':
    case 'card-list':
      return block.href ? [block.href] : [];
    default:
      return [];
  }
}
for (const block of HOME_BLOCKS) {
  for (const href of blockHrefs(block)) {
    if (href.startsWith('/')) {
      check(
        knownRoutes.has(href),
        `homepage block ${block.id} targets unknown route: ${href}`
      );
    }
  }
}

const ids = HOME_BLOCKS.map((block) => block.id);
check(new Set(ids).size === ids.length, 'homepage block ids must be unique');
for (const locale of locales) {
  if (locale !== defaultLocale) {
    check(
      Boolean(HOME_BLOCKS_I18N[locale]),
      `active locale lacks homepage blocks: ${locale}`
    );
  }
}

const activeThemeCss = read('src/config/style/active-theme.css');
const activeFonts = read('src/components/site/active-fonts.ts');
const cssTheme = activeThemeCss.match(/themes\/([^/]+)\/tokens\.css/)?.[1];
const fontTheme = activeFonts.match(/themes\/([^/]+)\/fonts/)?.[1];
check(Boolean(cssTheme), 'active CSS theme selector is invalid');
check(cssTheme === fontTheme, 'active CSS and font themes differ');
check(
  cssTheme === siteManifest.theme,
  'active theme differs from site manifest'
);
check(cssTheme === uiRecipe.theme, 'active theme differs from UI recipe');
try {
  validateUIRecipe(uiRecipe);
  checks += 1;
} catch (error) {
  errors.push(error instanceof Error ? error.message : String(error));
}

const brandCss = read('src/components/site/brand.css');
for (const variable of [
  '--brand-primary',
  '--brand-primary-dim',
  '--brand-on-primary',
]) {
  const matches = brandCss.match(new RegExp(`${variable}\\s*:`, 'g')) ?? [];
  check(
    matches.length === 1,
    `${variable} must appear exactly once in brand.css`
  );
}
for (const theme of contract.supported.themes) {
  const tokens = read(`src/components/site/themes/${theme}/tokens.css`);
  check(
    tokens.includes('--site-primary: var(--brand-primary)'),
    `${theme} must derive --site-primary from brand.css`
  );
}

for (const asset of [
  siteAssets.brand.logo,
  siteAssets.brand.favicon,
  siteAssets.brand.ogImage,
]) {
  check(
    fs.existsSync(publicFile(asset) ?? ''),
    `asset manifest file is missing: ${asset}`
  );
}
check(
  envConfigs.app_logo ===
    (process.env.NEXT_PUBLIC_APP_LOGO ?? siteAssets.brand.logo),
  'runtime logo differs from asset manifest'
);
check(
  envConfigs.app_favicon ===
    (process.env.NEXT_PUBLIC_APP_FAVICON ?? siteAssets.brand.favicon),
  'runtime favicon differs from asset manifest'
);
check(
  envConfigs.app_preview_image ===
    (process.env.NEXT_PUBLIC_APP_PREVIEW_IMAGE ?? siteAssets.brand.ogImage),
  'runtime preview image differs from asset manifest'
);
if (gameConfig.heroStyle === 'video-center') {
  check(
    Boolean(gameConfig.trailerUrl),
    'video-center hero requires trailerUrl'
  );
}
if (gameConfig.heroStyle === 'cover-split') {
  check(Boolean(gameConfig.coverImage), 'cover-split hero requires coverImage');
  if (gameConfig.coverImage?.startsWith('/')) {
    check(
      fs.existsSync(publicFile(gameConfig.coverImage) ?? ''),
      `cover image is missing: ${gameConfig.coverImage}`
    );
  }
}
if (gameConfig.heroStyle === 'gameplay-panel') {
  check(
    Boolean(gameConfig.gameplayImage),
    'gameplay-panel hero requires gameplayImage'
  );
  if (gameConfig.gameplayImage?.startsWith('/')) {
    check(
      fs.existsSync(publicFile(gameConfig.gameplayImage) ?? ''),
      `gameplay image is missing: ${gameConfig.gameplayImage}`
    );
  }
}

if (siteManifest.planSha256) {
  check(
    /^[a-f0-9]{64}$/.test(siteManifest.planSha256),
    'planSha256 must be a SHA-256 hex digest'
  );
  const placeholderFiles = [
    'src/generated/game-config.ts',
    'src/generated/homepage.ts',
    'src/generated/visual-profile.json',
  ];
  for (const relative of placeholderFiles) {
    const text = read(relative);
    check(
      !/Example Game|REPLACE_WITH_OFFICIAL_SOURCE|Replace this/.test(text),
      `generated site retains placeholder in ${relative}`
    );
  }
}

if (errors.length > 0) {
  for (const error of errors) console.error(`SITE_VALIDATE_ERROR ${error}`);
  console.error(
    `SITE_VALIDATE_DONE status=failed checks=${checks} errors=${errors.length}`
  );
  process.exit(1);
}

console.log(`SITE_VALIDATE_DONE status=ok checks=${checks} errors=0`);
