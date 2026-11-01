import fs from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import Link from 'next/link';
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
import { hreflangAlternates } from '@/shared/lib/seo';

const PUBLISHED = '2026-11-01';
function guide(locale: NewsLocale, slug: LocalizedGuideSlug) {
  const file = path.join(
    process.cwd(),
    'content/localized-guides',
    locale,
    `${slug}.mdx`
  );
  return matter(fs.readFileSync(file, 'utf8'));
}

function guidePath(slug: LocalizedGuideSlug) {
  return LOCALIZED_GUIDE_PATHS[slug];
}

function url(locale: NewsLocale, slug: LocalizedGuideSlug) {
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
    },
  };
}

export async function LocalizedGuide({
  locale,
  slug,
}: {
  locale: NewsLocale;
  slug: LocalizedGuideSlug;
}) {
  const copy = NEWS_COPY[locale];
  const { data, content } = guide(locale, slug);
  const pageUrl = url(locale, slug);
  const pagePath = guidePath(slug);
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
      datePublished: PUBLISHED,
      dateModified: data.lastModified ?? PUBLISHED,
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
          }).format(new Date(PUBLISHED))}
        </p>
        <div className="prose prose-lg prose-invert prose-a:text-[#e3c174] prose-headings:text-[#eee7d7] prose-table:block prose-table:overflow-x-auto prose-table:whitespace-nowrap sm:prose-table:whitespace-normal mt-9 max-w-none">
          {body}
        </div>
      </article>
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
