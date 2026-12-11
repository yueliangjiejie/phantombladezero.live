import fs from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShareActions } from '@/components/site/ShareActions';
import { BreadcrumbJsonLd, FaqAccordion } from '@/components/site/ui';
import matter from 'gray-matter';
import { compileMDX } from 'next-mdx-remote/rsc';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

import { gameConfig } from '@/config/game';
import {
  COMPLETE_GUIDE_PATH,
  LOCALIZED_GUIDE_PATHS,
  NEWS_COPY,
  NEWS_LOCALES,
  START_GUIDE_PATH,
  type LocalizedGuideSlug,
  type NewsLocale,
} from '@/config/news-locales';
import {
  hreflangAlternates,
  serializeJsonLd,
  SHARE_IMAGE,
} from '@/shared/lib/seo';

/**
 * Slugs the shared renderer accepts beyond LOCALIZED_GUIDE_PATHS. The
 * Russian-only guide at /ru/guides/triple-threat is served by its own static
 * route (src/app/ru/guides/triple-threat/page.tsx) and is deliberately NOT
 * registered in LOCALIZED_GUIDE_PATHS: that registry feeds locale-agnostic
 * machinery — localizedGuideStaticParams() and the every-locale sitemap and
 * hreflang generation — which would emit routes and alternates for locales
 * whose MDX does not exist. Accepting the slug here keeps one rendering path
 * for all Russian guides; the path mapping below stays renderer-local.
 */
type GuideSlug = LocalizedGuideSlug | 'triple-threat';

function guide(locale: NewsLocale, slug: GuideSlug) {
  const file = path.join(
    process.cwd(),
    'content/localized-guides',
    locale,
    `${slug}.mdx`
  );
  return matter(fs.readFileSync(file, 'utf8'));
}

function guidePath(slug: GuideSlug): string {
  if (slug === 'triple-threat') return '/guides/triple-threat';
  return LOCALIZED_GUIDE_PATHS[slug];
}

function url(locale: NewsLocale, slug: GuideSlug) {
  return `${gameConfig.origin}/${locale}${guidePath(slug)}`;
}

export function localizedGuideMetadata(
  locale: NewsLocale,
  slug: LocalizedGuideSlug = 'getting-started'
): Metadata {
  const { data } = guide(locale, slug);
  return {
    title: data.title,
    description: data.description,
    alternates: {
      canonical: url(locale, slug),
      languages: hreflangAlternates(guidePath(slug)),
    },
    openGraph: {
      title: data.title,
      description: data.description,
      url: url(locale, slug),
      type: 'article',
      images: SHARE_IMAGE,
    },
    twitter: {
      card: 'summary_large_image',
      title: data.title,
      description: data.description,
      images: SHARE_IMAGE,
    },
  };
}

export async function LocalizedGuide({
  locale,
  slug,
}: {
  locale: NewsLocale;
  slug: GuideSlug;
}) {
  const copy = NEWS_COPY[locale];
  const { data, content } = guide(locale, slug);
  const pageUrl = url(locale, slug);
  const pagePath = guidePath(slug);
  // Slugs outside LOCALIZED_GUIDE_PATHS (currently only the Russian-only
  // /ru/guides/triple-threat) have no English/zh/de/es/pt equivalents, so
  // the language switcher below would link to URLs that do not exist.
  const hasLanguageSwitcher = slug !== 'triple-threat';
  const { content: body } = await compileMDX({
    source: content,
    options: {
      mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] },
    },
    components: {
      a: ({ href, children }) => (
        <a
          href={href}
          rel={
            href?.startsWith('http')
              ? 'nofollow noopener noreferrer'
              : undefined
          }
        >
          {children}
        </a>
      ),
    },
  });
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: data.title,
      description: data.description,
      datePublished: data.date,
      dateModified: data.lastModified ?? data.date,
      inLanguage: copy.langTag,
      mainEntityOfPage: pageUrl,
      author: { '@type': 'Organization', name: gameConfig.siteName },
      publisher: { '@type': 'Organization', name: gameConfig.siteName },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: copy.home,
          item: `${gameConfig.origin}/${locale}`,
        },
        { '@type': 'ListItem', position: 2, name: data.title, item: pageUrl },
      ],
    },
  ];
  // Frontmatter `faq: [{ q, a }]` → visible accordion. FaqAccordion emits the
  // FAQPage JSON-LD itself, same as the [locale] guide route, so it is not
  // duplicated here. Answers must be written in the page's own language.
  const faq = Array.isArray(data.faq)
    ? (data.faq as { q?: unknown; a?: unknown }[]).filter(
        (it): it is { q: string; a: string } =>
          typeof it?.q === 'string' && typeof it?.a === 'string'
      )
    : [];
  return (
    <main className="pt-8 sm:pt-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <nav aria-label={copy.home} className="text-sm text-[#c7c0b2]">
        <Link href={`/${locale}`} className="underline underline-offset-4">
          {copy.home}
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{data.title}</span>
      </nav>
      {hasLanguageSwitcher && (
        <nav
          aria-label={copy.languages}
          className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#d6c8aa]"
        >
          <Link
            href={pagePath}
            className="min-h-11 py-2 underline underline-offset-4"
          >
            English
          </Link>
          <Link
            href={`/zh${pagePath}`}
            className="min-h-11 py-2 underline underline-offset-4"
          >
            简体中文
          </Link>
          {NEWS_LOCALES.map((other) => (
            <Link
              key={other}
              href={`/${other}${pagePath}`}
              className="min-h-11 py-2 underline underline-offset-4"
            >
              {NEWS_COPY[other].language}
            </Link>
          ))}
        </nav>
      )}
      <article className="mt-7 min-w-0">
        <p className="text-xs font-semibold tracking-wider text-[#d0ab61] uppercase">
          {data.badge}
        </p>
        <h1 className="mt-3 max-w-4xl text-3xl leading-tight font-semibold sm:text-5xl">
          {data.title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[#c7c0b2]">
          {data.description}
        </p>
        <p className="mt-3 text-sm text-[#aa9f8d]">
          {copy.published}:{' '}
          {new Intl.DateTimeFormat(copy.langTag, {
            dateStyle: 'long',
            timeZone: 'UTC',
          }).format(new Date(data.date))}
        </p>
        <div className="mt-7">
          <ShareActions url={pageUrl} title={data.title} locale={locale} />
        </div>
        <div className="prose prose-lg prose-invert prose-a:text-[#e3c174] prose-headings:text-[#eee7d7] prose-table:block prose-table:overflow-x-auto prose-table:whitespace-nowrap sm:prose-table:whitespace-normal mt-9 max-w-none">
          {body}
        </div>
      </article>
      {faq.length > 0 && (
        <section className="mt-12">
          <h2 className="site-label-md text-site-on-surface mb-4">
            {copy.faq}
          </h2>
          <FaqAccordion items={faq} />
        </section>
      )}
      <section className="mt-12 border-t border-[#9b824c]/40 pt-7">
        <Link
          href={`/${locale}${slug === 'complete-guide' ? START_GUIDE_PATH : COMPLETE_GUIDE_PATH}`}
          className="mr-5 inline-flex min-h-11 items-center font-semibold text-[#e3c174] underline underline-offset-4"
        >
          {slug === 'complete-guide' ? copy.startGuide : copy.completeGuide} →
        </Link>
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-11 items-center font-semibold text-[#e3c174] underline underline-offset-4"
        >
          {copy.home} →
        </Link>
      </section>
    </main>
  );
}

export function LocalizedGettingStarted({ locale }: { locale: NewsLocale }) {
  return <LocalizedGuide locale={locale} slug="getting-started" />;
}

const bossSlugs = [
  'gold-masked-one',
  'hua-deathly-betrothed',
  'three-faced-puppet',
  'the-hunt',
  'peng-meng',
  'hua-qianxiao',
  'meng-hua',
  'mu-xiaokui',
  'mo-yuan',
  'seven-star-sword-formation',
] as const;

const bossHubCopy: Record<
  NewsLocale,
  { title: string; description: string; launch: string; preview: string }
> = {
  de: {
    title: 'Phantom Blade Zero: Boss-Guides',
    description:
      'Guides zur veröffentlichten Version und eine klar datierte offizielle Vorschau. Jede Seite nennt ihre Quellen und Grenzen.',
    launch: 'Guides zur veröffentlichten Version',
    preview: 'Historische offizielle Vorschau von 2025',
  },
  es: {
    title: 'Phantom Blade Zero: guías de jefes',
    description:
      'Guías de la versión de lanzamiento y un avance oficial histórico, separados por fecha y tipo de fuente.',
    launch: 'Guías de la versión de lanzamiento',
    preview: 'Avance oficial histórico de 2025',
  },
  pt: {
    title: 'Phantom Blade Zero: guias de chefes',
    description:
      'Guias da versão de lançamento e uma prévia oficial histórica, com datas e fontes claramente separadas.',
    launch: 'Guias da versão de lançamento',
    preview: 'Prévia oficial histórica de 2025',
  },
  ru: {
    title: 'Phantom Blade Zero: гиды по боссам',
    description:
      'Руководства для версии на выходе и датированное историческое официальное превью с указанием источников.',
    launch: 'Руководства для версии на выходе',
    preview: 'Историческое официальное превью 2025 года',
  },
};

export function localizedBossHubMetadata(locale: NewsLocale): Metadata {
  const copy = bossHubCopy[locale];
  const url = `${gameConfig.origin}/${locale}/guides/bosses`;
  return {
    title: copy.title,
    description: copy.description,
    alternates: {
      canonical: url,
      languages: hreflangAlternates('/guides/bosses'),
    },
    openGraph: { title: copy.title, description: copy.description, url },
  };
}

export function LocalizedBossHub({ locale }: { locale: NewsLocale }) {
  const copy = bossHubCopy[locale];
  return (
    <main className="pt-8 sm:pt-12">
      {/* 本地化攻略页与新闻页都已带面包屑，唯独两个 hub 没有 —— 补齐同一类页面。 */}
      <BreadcrumbJsonLd
        site={gameConfig.origin}
        locale={locale}
        items={[
          { label: NEWS_COPY[locale].home, href: '/' },
          { label: copy.title, href: '/guides/bosses' },
        ]}
      />
      <nav
        aria-label={NEWS_COPY[locale].home}
        className="text-sm text-[#c7c0b2]"
      >
        <Link href={`/${locale}`} className="underline underline-offset-4">
          {NEWS_COPY[locale].home}
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{copy.title}</span>
      </nav>
      <h1 className="mt-7 max-w-4xl text-3xl leading-tight font-semibold sm:text-5xl">
        {copy.title}
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-[#c7c0b2]">
        {copy.description}
      </p>
      {[bossSlugs.slice(0, 3), bossSlugs.slice(3)].map((group, index) => (
        <section key={index} className="mt-10">
          <h2 className="text-xl font-semibold text-[#eee7d7]">
            {index === 0 ? copy.launch : copy.preview}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {group.map((slug) => {
              const { data } = guide(locale, slug);
              return (
                <Link
                  key={slug}
                  href={`/${locale}${LOCALIZED_GUIDE_PATHS[slug]}`}
                  className="min-h-11 rounded-lg border border-[#9b824c]/40 bg-[#161514] p-5 hover:border-[#e3c174] focus-visible:outline-2 focus-visible:outline-[#e3c174]"
                >
                  <span className="text-lg font-semibold text-[#e3c174]">
                    {data.title}
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-[#c7c0b2]">
                    {data.description}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      <Link
        href={`/${locale}/guides/combat/first-week-combat-guide`}
        className="mt-10 inline-flex min-h-11 items-center font-semibold text-[#e3c174] underline underline-offset-4"
      >
        {guide(locale, 'first-week-combat-guide').data.title} →
      </Link>
    </main>
  );
}
