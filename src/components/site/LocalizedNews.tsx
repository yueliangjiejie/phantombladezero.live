import fs from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { fontVars } from '@/components/site/active-fonts';
import { BackToTop } from '@/components/site/BackToTop';
import { ClarityScript } from '@/components/site/ClarityScript';
import { LocalizedSearchBox } from '@/components/site/LocalizedSearchBox';
import { ShareActions } from '@/components/site/ShareActions';
import { BreadcrumbJsonLd } from '@/components/site/ui';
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
  NEWS_SLUGS,
  START_GUIDE_PATH,
  type NewsLocale,
} from '@/config/news-locales';
import {
  hreflangAlternates,
  serializeJsonLd,
  SHARE_IMAGE,
} from '@/shared/lib/seo';

const NEWS_ROOT = path.join(process.cwd(), 'content/localized-news');
const NEWS_PUBLISHED = '2026-11-01';

function newsFile(locale: NewsLocale, slug: string) {
  return path.join(NEWS_ROOT, locale, `${slug}.mdx`);
}

function article(locale: NewsLocale, slug: string) {
  if (!NEWS_SLUGS.some((candidate) => candidate === slug)) notFound();
  const file = newsFile(locale, slug);
  if (!fs.existsSync(file)) notFound();
  return matter(fs.readFileSync(file, 'utf8'));
}

function guideDocument(locale: NewsLocale, slug: string) {
  return matter(
    fs.readFileSync(
      path.join(
        process.cwd(),
        'content/localized-guides',
        locale,
        `${slug}.mdx`
      ),
      'utf8'
    )
  );
}

function url(locale: NewsLocale, slug?: string) {
  return `${gameConfig.origin}/${locale}${slug ? `/guides/news/${slug}` : ''}`;
}

export function newsHubMetadata(locale: NewsLocale): Metadata {
  const copy = NEWS_COPY[locale];
  return {
    title: copy.title,
    description: copy.description,
    alternates: {
      canonical: url(locale),
      languages: hreflangAlternates('/'),
    },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: url(locale),
      images: SHARE_IMAGE,
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.title,
      description: copy.description,
      images: SHARE_IMAGE,
    },
  };
}

export function newsArchiveMetadata(locale: NewsLocale): Metadata {
  const copy = NEWS_COPY[locale];
  const archiveUrl = `${gameConfig.origin}/${locale}/guides/news`;
  return {
    title: copy.news,
    description: copy.newsDescription,
    alternates: {
      canonical: archiveUrl,
      languages: hreflangAlternates('/guides/news'),
    },
    openGraph: {
      title: copy.news,
      description: copy.newsDescription,
      url: archiveUrl,
      images: SHARE_IMAGE,
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.news,
      description: copy.newsDescription,
      images: SHARE_IMAGE,
    },
  };
}

export function newsArticleMetadata(
  locale: NewsLocale,
  slug: string
): Metadata {
  const { data } = article(locale, slug);
  const pageUrl = url(locale, slug);
  return {
    title: data.title,
    description: data.description,
    alternates: {
      canonical: pageUrl,
      languages: hreflangAlternates(`/guides/news/${slug}`),
    },
    openGraph: {
      title: data.title,
      description: data.description,
      url: pageUrl,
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

const languageLinks = [
  { label: 'English', href: '/' },
  { label: '简体中文', href: '/zh' },
  ...NEWS_LOCALES.map((locale) => ({
    label: NEWS_COPY[locale].language,
    href: `/${locale}`,
  })),
];

export function NewsLayout({
  locale,
  children,
}: {
  locale: NewsLocale;
  children: React.ReactNode;
}) {
  const copy = NEWS_COPY[locale];
  const navLinks = [
    { href: `/${locale}${COMPLETE_GUIDE_PATH}`, label: copy.completeGuide },
    { href: `/${locale}/guides/bosses`, label: copy.bosses },
    { href: `/${locale}#search`, label: copy.search },
    { href: `/${locale}/guides/news`, label: copy.news },
    { href: `/${locale}/legends`, label: copy.legends },
  ];
  return (
    <html lang={copy.langTag}>
      {/* This shell is outside app/[locale]/layout, so the document head lives here.
          The lint rule only allows <head> under app/. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9996546501696954"
          crossOrigin="anonymous"
          async
        />
        <ClarityScript />
      </head>
      <>
        <Script id="plausible-queue" strategy="afterInteractive">
          {`window.plausible = window.plausible || function(){(window.plausible.q = window.plausible.q || []).push(arguments);};`}
        </Script>
        <Script
          src="https://plausible.shipsolo.io/js/script.js"
          data-domain="phantombladezero.live"
          defer
          strategy="afterInteractive"
        />
      </>
      <body className={`${fontVars} min-h-screen bg-[#090c0d] text-[#e9e4d8]`}>
        <header className="border-b border-[#9b824c]/40 bg-[#0e1213]/90">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <Link
              href={`/${locale}`}
              className="flex min-h-11 items-center gap-3 text-lg font-semibold text-[#e3c174] no-underline"
            >
              <Image
                src="/favicon.png"
                width={32}
                height={32}
                alt=""
                unoptimized
              />
              Phantom Blade Zero
            </Link>
            <details className="relative sm:hidden">
              <summary className="flex min-h-11 cursor-pointer list-none items-center px-2 text-sm font-semibold text-[#e3c174] [&::-webkit-details-marker]:hidden">
                {copy.menu}
              </summary>
              <nav
                aria-label={copy.navigation}
                className="absolute top-full right-0 z-20 w-64 max-w-[calc(100vw-2rem)] border border-[#9b824c]/40 bg-[#0e1213] p-3 shadow-xl"
              >
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block min-h-11 py-3 text-sm text-[#e3c174] underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </details>
            <nav
              aria-label={copy.navigation}
              className="hidden flex-wrap items-center gap-x-5 gap-y-1 text-sm sm:flex"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex min-h-11 items-center text-[#e3c174] underline underline-offset-4"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-4 sm:px-6">{children}</div>
        <footer className="mx-auto mt-16 max-w-5xl border-t border-[#9b824c]/30 px-4 py-7 text-sm text-[#c2b8a3] sm:px-6">
          <p>{copy.disclaimer}</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            <Link
              href={`/${locale}/about`}
              className="inline-flex min-h-11 items-center text-[#e3c174] underline underline-offset-4"
            >
              {copy.about}
            </Link>
            <Link
              href={`/${locale}/contact`}
              className="inline-flex min-h-11 items-center text-[#e3c174] underline underline-offset-4"
            >
              {copy.contact}
            </Link>
          </div>
          <nav
            aria-label={copy.languages}
            className="mt-4 flex flex-wrap gap-x-5 gap-y-2"
          >
            {languageLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="min-h-11 py-2 underline underline-offset-4"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </footer>
        <BackToTop label={copy.backToTop} />
      </body>
    </html>
  );
}

export function NewsHub({ locale }: { locale: NewsLocale }) {
  const copy = NEWS_COPY[locale];
  const items = NEWS_SLUGS.map((slug) => ({
    slug,
    ...article(locale, slug),
  }));
  const guides = Object.entries(LOCALIZED_GUIDE_PATHS).map(([slug, route]) => ({
    slug,
    route,
    ...guideDocument(locale, slug),
  }));
  const guideCards = guides.filter(
    ({ route }) =>
      route.startsWith('/guides/') &&
      route !== START_GUIDE_PATH &&
      route !== COMPLETE_GUIDE_PATH
  );
  const utilities = guides.filter(({ route }) => !route.startsWith('/guides/'));
  const searchItems = [
    ...guides.map(({ route, data, content }) => ({
      href: `/${locale}${route}`,
      title: data.title as string,
      description: data.description as string,
      headings: [...content.matchAll(/^#{2,3}\s+(.+)$/gm)]
        .map((match) => match[1])
        .join(' '),
    })),
    ...items.map(({ slug, data, content }) => ({
      href: `/${locale}/guides/news/${slug}`,
      title: data.title as string,
      description: data.description as string,
      headings: [...content.matchAll(/^#{2,3}\s+(.+)$/gm)]
        .map((match) => match[1])
        .join(' '),
    })),
  ];
  return (
    <main className="pt-10 sm:pt-14">
      <p className="text-xs font-semibold tracking-[0.18em] text-[#d0ab61] uppercase">
        {copy.archive}
      </p>
      <h1 className="mt-3 max-w-3xl text-3xl leading-tight font-semibold sm:text-5xl">
        {copy.title}
      </h1>
      <p className="mt-5 max-w-3xl text-base leading-7 text-[#c7c0b2]">
        {copy.description}
      </p>
      <p className="mt-3 text-sm text-[#aa9f8d]">{copy.sourceNote}</p>
      <nav className="mt-7 flex flex-wrap gap-3" aria-label={copy.navigation}>
        {[
          { href: START_GUIDE_PATH, label: copy.startGuide },
          { href: COMPLETE_GUIDE_PATH, label: copy.completeGuide },
          { href: '/guides/bosses', label: copy.bosses },
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={`/${locale}${href}`}
            className="inline-flex min-h-11 items-center border border-[#9b824c]/40 bg-[#171b1b]/80 px-4 py-2 font-semibold text-[#e3c174] underline underline-offset-4"
          >
            {label} →
          </Link>
        ))}
      </nav>
      <LocalizedSearchBox
        items={searchItems}
        label={copy.search}
        placeholder={copy.searchPlaceholder}
        empty={copy.noResults}
        lang={copy.langTag}
      />
      <section className="mt-12" aria-labelledby="guides-heading">
        <h2 id="guides-heading" className="text-xl font-semibold">
          {copy.guides}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {guideCards.map(({ slug, route, data }) => (
            <Link
              key={slug}
              href={`/${locale}${route}`}
              className="block min-h-11 rounded border border-[#9b824c]/40 bg-[#171b1b]/80 p-5 hover:border-[#e3c174] focus-visible:outline-2 focus-visible:outline-[#e3c174]"
            >
              <h3 className="text-lg leading-snug font-semibold text-[#e3c174]">
                {data.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#c7c0b2]">
                {data.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-12" aria-labelledby="help-heading">
        <h2 id="help-heading" className="text-xl font-semibold">
          {copy.help}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {utilities.map(({ slug, route, data }) => (
            <Link
              key={slug}
              href={`/${locale}${route}`}
              className="block min-h-11 rounded border border-[#9b824c]/40 bg-[#171b1b]/80 p-5 hover:border-[#e3c174] focus-visible:outline-2 focus-visible:outline-[#e3c174]"
            >
              <h3 className="text-lg leading-snug font-semibold text-[#e3c174]">
                {data.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#c7c0b2]">
                {data.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
      <section
        id="news"
        className="mt-12 scroll-mt-24"
        aria-labelledby="news-heading"
      >
        <h2 id="news-heading" className="text-xl font-semibold">
          {copy.news}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {items.map(({ slug, data }) => (
            <article
              key={slug}
              className="min-w-0 border border-[#9b824c]/40 bg-[#171b1b]/80 p-5 sm:p-6"
            >
              <p className="text-xs text-[#d0ab61]">{data.badge}</p>
              <h3 className="mt-3 text-xl leading-snug font-semibold">
                {data.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#c7c0b2]">
                {data.description}
              </p>
              <Link
                href={`/${locale}/guides/news/${slug}`}
                className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-[#e3c174] underline underline-offset-4"
              >
                {copy.read} →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export function NewsArchive({ locale }: { locale: NewsLocale }) {
  const copy = NEWS_COPY[locale];
  const items = NEWS_SLUGS.map((slug) => ({
    slug,
    data: article(locale, slug).data,
  }));
  return (
    <main className="pt-10 sm:pt-14">
      {/* en/zh 的新闻归档页有面包屑结构化数据，de/es/pt/ru 一直没有 —— 同一类页面
          因语言不同而输出不同，是本轮审计里唯一可复现的 schema 缺口。 */}
      <BreadcrumbJsonLd
        site={gameConfig.origin}
        locale={locale}
        items={[
          { label: copy.home, href: '/' },
          { label: copy.news, href: '/guides/news' },
        ]}
      />
      <nav
        aria-label={copy.home}
        className="text-sm break-words text-[#c7c0b2]"
      >
        <Link href={`/${locale}`} className="underline underline-offset-4">
          {copy.home}
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{copy.news}</span>
      </nav>
      <h1 className="mt-7 max-w-3xl text-3xl leading-tight font-semibold sm:text-5xl">
        {copy.news}
      </h1>
      <p className="mt-5 max-w-3xl text-base leading-7 text-[#c7c0b2]">
        {copy.newsDescription}
      </p>
      <p className="mt-3 text-sm text-[#aa9f8d]">{copy.sourceNote}</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {items.map(({ slug, data }) => (
          <Link
            key={slug}
            href={`/${locale}/guides/news/${slug}`}
            className="block min-h-11 rounded border border-[#9b824c]/40 bg-[#171b1b]/80 p-5 hover:border-[#e3c174] focus-visible:outline-2 focus-visible:outline-[#e3c174]"
          >
            <span className="text-xs text-[#d0ab61]">{data.badge}</span>
            <h2 className="mt-3 text-xl leading-snug font-semibold text-[#e3c174]">
              {data.title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#c7c0b2]">
              {data.description}
            </p>
          </Link>
        ))}
      </div>
      <Link
        href="/guides/news"
        className="mt-8 inline-flex min-h-11 items-center text-[#e3c174] underline underline-offset-4"
      >
        {copy.fullSite} →
      </Link>
    </main>
  );
}

export async function NewsArticle({
  locale,
  slug,
}: {
  locale: NewsLocale;
  slug: string;
}) {
  const copy = NEWS_COPY[locale];
  const { data, content } = article(locale, slug);
  const pageUrl = url(locale, slug);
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
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: data.title,
    description: data.description,
    datePublished: NEWS_PUBLISHED,
    dateModified: data.lastModified ?? NEWS_PUBLISHED,
    inLanguage: copy.langTag,
    mainEntityOfPage: pageUrl,
    author: { '@type': 'Organization', name: gameConfig.siteName },
    publisher: { '@type': 'Organization', name: gameConfig.siteName },
  };
  return (
    <main className="pt-8 sm:pt-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <BreadcrumbJsonLd
        site={gameConfig.origin}
        locale={locale}
        items={[
          { label: copy.home, href: '/' },
          { label: copy.news, href: '/guides/news' },
          { label: data.title, href: `/guides/news/${slug}` },
        ]}
      />
      <nav aria-label={copy.home} className="text-sm text-[#c7c0b2]">
        <Link href={`/${locale}`} className="underline underline-offset-4">
          {copy.home}
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{data.title}</span>
      </nav>
      <nav
        aria-label={copy.languages}
        className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#d6c8aa]"
      >
        <Link
          href={`/guides/news/${slug}`}
          className="min-h-11 py-2 underline underline-offset-4"
        >
          English
        </Link>
        <Link
          href={`/zh/guides/news/${slug}`}
          className="min-h-11 py-2 underline underline-offset-4"
        >
          简体中文
        </Link>
        {NEWS_LOCALES.map((other) => (
          <Link
            key={other}
            href={`/${other}/guides/news/${slug}`}
            className="min-h-11 py-2 underline underline-offset-4"
          >
            {NEWS_COPY[other].language}
          </Link>
        ))}
      </nav>
      <article className="mt-7 min-w-0">
        <p className="text-xs font-semibold tracking-wider text-[#d0ab61] uppercase">
          {data.badge}
        </p>
        <h1 className="mt-3 max-w-4xl text-3xl leading-tight font-semibold break-words sm:text-5xl">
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
          }).format(new Date(NEWS_PUBLISHED))}
        </p>
        <div className="mt-7">
          <ShareActions url={pageUrl} title={data.title} locale={locale} />
        </div>
        <div className="prose prose-lg prose-invert prose-a:text-[#e3c174] prose-headings:text-[#eee7d7] prose-table:block prose-table:overflow-x-auto prose-table:whitespace-nowrap sm:prose-table:whitespace-normal mt-9 max-w-none">
          {body}
        </div>
      </article>
      <section className="mt-12 border-t border-[#9b824c]/40 pt-7">
        <h2 className="text-xl font-semibold">{copy.archive}</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {NEWS_SLUGS.filter((other) => other !== slug).map((other) => (
            <Link
              key={other}
              href={`/${locale}/guides/news/${other}`}
              className="flex min-h-11 items-center border border-[#9b824c]/40 px-3 py-2 text-sm text-[#e3c174]"
            >
              {article(locale, other).data.title}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
