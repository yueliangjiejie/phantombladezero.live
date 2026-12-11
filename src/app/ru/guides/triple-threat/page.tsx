import fs from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import matter from 'gray-matter';

import { LocalizedGuide } from '@/components/site/LocalizedGuide';

import { gameConfig } from '@/config/game';
import { serializeJsonLd, SHARE_IMAGE } from '@/shared/lib/seo';

/**
 * /ru/guides/triple-threat is three path segments, so the existing
 * /ru/guides/[category]/[slug] route — which always produces four — cannot
 * carry it. This static route renders the same localized MDX as the other
 * Russian guides. Metadata is built here rather than via
 * localizedGuideMetadata() because the route is not registered in
 * LOCALIZED_GUIDE_PATHS (src/config/news-locales), so that helper cannot
 * resolve this page's canonical URL.
 */
const LOCALE = 'ru';
const PAGE_PATH = '/guides/triple-threat';
const MDX_REL = 'content/localized-guides/ru/triple-threat.mdx';

/**
 * Canonical URL, built with the exact formula the shared renderer uses for
 * the same slug (LocalizedGuide.url(): origin + locale + guidePath), so page
 * metadata, JSON-LD, the renderer's share link and the sitemap entry can
 * never disagree about this page's address.
 */
function pageUrl() {
  return `${gameConfig.origin}/${LOCALE}${PAGE_PATH}`;
}

/** Frontmatter of the MDX file this page renders. Build-time only. */
function readGuideFrontmatter() {
  const { data } = matter(
    fs.readFileSync(path.join(process.cwd(), MDX_REL), 'utf8')
  );
  return {
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
    date: String(data.date ?? ''),
    lastModified: String(data.lastModified ?? data.date ?? ''),
  };
}

export const dynamic = 'force-static';

export function generateMetadata(): Metadata {
  const { title, description, date, lastModified } = readGuideFrontmatter();
  const url = pageUrl();

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      locale: LOCALE,
      url,
      title,
      description,
      siteName: gameConfig.siteName,
      images: SHARE_IMAGE,
      publishedTime: date,
      modifiedTime: lastModified,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: SHARE_IMAGE,
    },
  };
}

export default function Page() {
  const { title, description, date, lastModified } = readGuideFrontmatter();
  const url = pageUrl();

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    image: SHARE_IMAGE,
    datePublished: date,
    dateModified: lastModified,
    inLanguage: LOCALE,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Главная',
        // Same home-URL formula the shared renderer's breadcrumb uses
        // (LocalizedGuide itemListElement[0]); `localizedUrl` is not imported
        // on this page and must not be referenced.
        item: `${gameConfig.origin}/${LOCALE}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: title,
        item: url,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <LocalizedGuide locale={LOCALE} slug="triple-threat" />
    </>
  );
}
