import fs from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { fontVars } from '@/components/site/active-fonts';
import matter from 'gray-matter';
import { compileMDX } from 'next-mdx-remote/rsc';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

import { gameConfig } from '@/config/game';
import {
  COMPLETE_GUIDE_PATH,
  NEWS_COPY,
  NEWS_LOCALES,
  NEWS_SLUGS,
  START_GUIDE_PATH,
  type NewsLocale,
} from '@/config/news-locales';
import { hreflangAlternates } from '@/shared/lib/seo';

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
      languages: hreflangAlternates('/guides/news'),
    },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: url(locale),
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
    },
  };
}

const languageLinks = [
  { label: 'English', href: '/guides/news' },
  { label: '简体中文', href: '/zh/guides/news' },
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
  return (
    <html lang={copy.langTag}>
      <head>
        <Script id="plausible-queue" strategy="beforeInteractive">
          {`window.plausible = window.plausible || function(){(window.plausible.q = window.plausible.q || []).push(arguments);};`}
        </Script>
        <Script
          src="https://plausible.shipsolo.io/js/script.js"
          data-domain="phantombladezero.live"
          defer
          strategy="beforeInteractive"
        />
      </head>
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
            <Link
              href="/guides/news"
              className="flex min-h-11 items-center text-sm text-[#d6c8aa] underline underline-offset-4"
            >
              {copy.fullSite}
            </Link>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-4 sm:px-6">{children}</div>
        <footer className="mx-auto mt-16 max-w-5xl border-t border-[#9b824c]/30 px-4 py-7 text-sm text-[#c2b8a3] sm:px-6">
          <p>{copy.disclaimer}</p>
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
      </body>
    </html>
  );
}

export function NewsHub({ locale }: { locale: NewsLocale }) {
  const copy = NEWS_COPY[locale];
  const items = NEWS_SLUGS.map((slug) => ({
    slug,
    data: article(locale, slug).data,
  }));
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
      <Link
        href={`/${locale}${START_GUIDE_PATH}`}
        className="mt-7 inline-flex min-h-11 items-center border border-[#9b824c]/40 bg-[#171b1b]/80 px-4 py-2 font-semibold text-[#e3c174] underline underline-offset-4"
      >
        {copy.startGuide} →
      </Link>
      <Link
        href={`/${locale}${COMPLETE_GUIDE_PATH}`}
        className="mt-7 ml-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#e3c174] underline underline-offset-4"
      >
        {copy.completeGuide} →
      </Link>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {items.map(({ slug, data }) => (
          <article
            key={slug}
            className="min-w-0 border border-[#9b824c]/40 bg-[#171b1b]/80 p-5 sm:p-6"
          >
            <p className="text-xs text-[#d0ab61]">{data.badge}</p>
            <h2 className="mt-3 text-xl leading-snug font-semibold">
              {data.title}
            </h2>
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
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
          }).format(new Date(NEWS_PUBLISHED))}
        </p>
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
