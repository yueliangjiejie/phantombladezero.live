import fs from 'fs';
import path from 'path';
import type { MetadataRoute } from 'next';
import matter from 'gray-matter';

import {
  getAllEntities,
  getEntities,
  getPublishedEntityKinds,
} from '@/config/entities-content';
import { gameConfig } from '@/config/game';
import { getAllGuides, getGuideCategories } from '@/config/guides-content';
import { defaultLocale, locales } from '@/config/locale';
import {
  COMPLETE_GUIDE_PATH,
  isPublishedInternationalPath,
  LOCALIZED_GUIDE_PATHS,
  NEWS_COPY,
  NEWS_LOCALES,
  NEWS_SLUGS,
  newsLocalePath,
  START_GUIDE_PATH,
} from '@/config/news-locales';

// force-static: this route reads content files via fs at generation time.
// Without it, Next may render the sitemap per-request on Cloudflare Workers,
// where fs is unavailable — the route then throws and /sitemap.xml returns 500.
// Dates are intentionally build-time snapshots; they refresh on each deploy.
export const dynamic = 'force-static';

const SITE =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || gameConfig.origin;

/**
 * Alternate-language URLs for one entry, mirroring localizedUrl()'s prefix
 * convention (default locale unprefixed, others /<locale>) but built on the
 * sitemap's own SITE base, so <loc> and its alternates can never claim
 * different origins. Returns undefined on single-locale sites.
 */
function localeUrl(pagePath: string, locale: string) {
  const normalized =
    !pagePath || pagePath === '/'
      ? ''
      : `/${pagePath.replace(/^\/+|\/+$/g, '')}`;
  const prefix = locale === defaultLocale ? '' : `/${locale}`;
  return `${SITE}${prefix}${normalized || (prefix ? '' : '/')}`;
}

function languageAlternates(pagePath: string) {
  if (locales.length < 2) return undefined;
  const languages: Record<string, string> = {};
  for (const locale of locales) languages[locale] = localeUrl(pagePath, locale);
  if (isPublishedInternationalPath(pagePath)) {
    for (const locale of NEWS_LOCALES) {
      languages[NEWS_COPY[locale].langTag] =
        `${SITE}${newsLocalePath(locale, pagePath)}`;
    }
  }
  languages['x-default'] = languages[defaultLocale];
  return { languages };
}

// Precomputed at module load from constants ONLY: "locale:pagePath" → the
// content file backing that route. Caller arguments are used purely as lookup
// keys, so no caller value can steer the filesystem path.
const LOCALIZED_FILES = new Map<string, string>(
  NEWS_LOCALES.flatMap(
    (locale) =>
      [
        ...NEWS_SLUGS.map((slug) => [
          `${locale}:/guides/news/${slug}`,
          `content/localized-news/${locale}/${slug}.mdx`,
        ]),
        ...Object.entries(LOCALIZED_GUIDE_PATHS).map(([slug, route]) => [
          `${locale}:${route}`,
          `content/localized-guides/${locale}/${slug}.mdx`,
        ]),
      ] as [string, string][]
  )
);

function localizedLastModified(locale: string, pagePath: string): string {
  if (pagePath === '/about') return '2026-11-02';
  if (pagePath === '/guides/news') return '2026-11-02';
  if (pagePath === '/' || pagePath === '/guides/bosses') return '2026-11-02';
  const rel = LOCALIZED_FILES.get(`${locale}:${pagePath}`);
  if (!rel) return '2026-11-02';
  const { data } = matter(
    fs.readFileSync(path.join(process.cwd(), rel), 'utf8')
  );
  return data.lastModified ?? data.date;
}

/**
 * Localized guide routes that exist in exactly one locale — currently the
 * Russian-only /ru/guides/triple-threat. They cannot ride LOCALIZED_GUIDE_PATHS,
 * whose fan-out assumes a de/es/pt file for every slug, so they are listed here
 * and their date is read from the MDX they point at.
 */
const SINGLE_LOCALE_GUIDE_ROUTES = [
  { locale: 'ru', pagePath: '/guides/triple-threat' },
] as const;

/**
 * Frontmatter date of one localized guide file, e.g.
 * content/localized-guides/ru/triple-threat.mdx. The file path is derived from
 * the constants above only — no caller value ever reaches the filesystem — and
 * the date is read rather than copied so the sitemap cannot claim a date the
 * article does not carry.
 */
function localizedGuideDate(locale: string, pagePath: string): string {
  const slug = pagePath.replace(/^\/+|\/+$/g, '').split('/').at(-1) ?? '';
  const rel = `content/localized-guides/${locale}/${slug}.mdx`;
  const { data } = matter(
    fs.readFileSync(path.join(process.cwd(), rel), 'utf8')
  );
  return data.lastModified ?? data.date;
}

// Bump manually when the home hub gains aggregated content or layout changes.
// Detail + category pages keep their own dates so they stay honest.
const SITE_LAST_UPDATED = '2026-01-01';

const max = (...dates: string[]) => dates.sort().at(-1)!;

export default function sitemap(): MetadataRoute.Sitemap {
  // Content is discovered from the filesystem (content/guides/**) — adding a
  // guide automatically adds its sitemap entry. Category listing pages are
  // included too; empty categories are skipped (getGuideCategories filters).
  const articles = getAllGuides();
  const categories = getGuideCategories();
  const entityKinds = getPublishedEntityKinds();
  const entities = getAllEntities();

  const latestGuideDate = articles
    .map((g) => g.lastModified ?? g.date)
    .sort()
    .at(-1);
  const hubLastModified = latestGuideDate
    ? max(SITE_LAST_UPDATED, latestGuideDate)
    : SITE_LAST_UPDATED;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE}/`,
      lastModified: hubLastModified,
      changeFrequency: 'weekly',
      priority: 1,
      alternates: languageAlternates('/'),
    },
    {
      url: `${SITE}/guides`,
      lastModified: hubLastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: languageAlternates('/guides'),
    },
    // Static pages that live outside content/guides and therefore were never
    // discovered by getAllGuides(). They are index,follow in their own
    // metadata, so leaving them out of the sitemap made Google rely on crawl
    // discovery alone — a silent coverage gap for high-intent terms like
    // "system requirements" and the FAQ/support pages. Keep this list in sync
    // with src/app/[locale]/<slug>/page.tsx files that are index,follow.
    {
      url: `${SITE}/faq`,
      lastModified: '2026-10-31',
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: languageAlternates('/faq'),
    },
    {
      url: `${SITE}/system-requirements`,
      lastModified: '2026-10-30',
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: languageAlternates('/system-requirements'),
    },
    {
      url: `${SITE}/support`,
      lastModified: '2026-11-07',
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: languageAlternates('/support'),
    },
    {
      url: `${SITE}/bug-report`,
      lastModified: '2026-11-06',
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: languageAlternates('/bug-report'),
    },
    {
      url: `${SITE}/about`,
      lastModified: '2026-10-30',
      changeFrequency: 'monthly',
      priority: 0.5,
      alternates: languageAlternates('/about'),
    },
  ];

  const categoryPages: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE}/guides/${c.slug}`,
    lastModified: hubLastModified,
    changeFrequency: 'weekly',
    priority: 0.7,
    alternates: languageAlternates(`/guides/${c.slug}`),
  }));

  const guidePages: MetadataRoute.Sitemap = articles.map((g) => ({
    url: `${SITE}${g.href}`,
    lastModified: g.lastModified ?? g.date,
    changeFrequency: 'monthly',
    priority: 0.8,
    alternates: languageAlternates(g.href),
  }));

  const entityHubPages: MetadataRoute.Sitemap =
    entityKinds.length > 0
      ? [
          {
            url: `${SITE}/database`,
            lastModified:
              entities
                .map((entity) => entity.updatedAt)
                .sort()
                .at(-1) ?? SITE_LAST_UPDATED,
            changeFrequency: 'weekly',
            priority: 0.9,
            alternates: languageAlternates('/database'),
          },
        ]
      : [];

  const entityCatalogPages: MetadataRoute.Sitemap = entityKinds.map((kind) => ({
    url: `${SITE}${kind.route}`,
    lastModified:
      getEntities(kind.id)
        .map((entity) => entity.updatedAt)
        .sort()
        .at(-1) ?? SITE_LAST_UPDATED,
    changeFrequency: 'weekly',
    priority: 0.8,
    alternates: languageAlternates(kind.route),
  }));

  const entityDetailPages: MetadataRoute.Sitemap = entities.map((entity) => ({
    url: `${SITE}${entity.href}`,
    lastModified: entity.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.7,
    alternates: languageAlternates(entity.href),
  }));

  const pages = [
    ...staticPages,
    ...categoryPages,
    ...guidePages,
    ...entityHubPages,
    ...entityCatalogPages,
    ...entityDetailPages,
  ];
  const published = pages.flatMap((page) => {
    const pagePath = page.url.slice(SITE.length) || '/';
    return locales.map((locale) => ({
      ...page,
      url: localeUrl(pagePath, locale),
    }));
  });
  const internationalPaths = [
    '/',
    '/about',
    '/guides/news',
    '/guides/bosses',
    ...NEWS_SLUGS.map((slug) => `/guides/news/${slug}`),
    ...Object.values(LOCALIZED_GUIDE_PATHS),
  ];
  const localizedPages = internationalPaths.flatMap((pagePath) =>
    NEWS_LOCALES.map((locale) => ({
      url: `${SITE}${newsLocalePath(locale, pagePath)}`,
      lastModified: localizedLastModified(locale, pagePath),
      changeFrequency: 'monthly' as const,
      priority:
        pagePath === '/guides/news' ||
        pagePath === START_GUIDE_PATH ||
        pagePath === COMPLETE_GUIDE_PATH
          ? 0.7
          : 0.6,
      alternates: languageAlternates(pagePath),
    }))
  );

  // Single-locale guides are appended last and skipped when the path is already
  // covered above, so listing one here can never emit a duplicate <loc> — if
  // LOCALIZED_GUIDE_PATHS ever registers the slug, that entry wins unchanged.
  // They carry no hreflang alternates: the de/es/pt versions do not exist, and
  // pointing at 404s is worse than staying silent.
  const coveredPaths = new Set(internationalPaths);
  const singleLocalePages: MetadataRoute.Sitemap = [];
  for (const route of SINGLE_LOCALE_GUIDE_ROUTES) {
    if (coveredPaths.has(route.pagePath)) continue;
    singleLocalePages.push({
      url: localeUrl(route.pagePath, route.locale),
      lastModified: localizedGuideDate(route.locale, route.pagePath),
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  return [...published, ...localizedPages, ...singleLocalePages];
}
