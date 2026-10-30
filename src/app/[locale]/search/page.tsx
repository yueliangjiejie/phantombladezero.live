import { Suspense } from 'react';
import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { SiteSearch, type SearchDocument } from '@/components/site/SiteSearch';
import { SectionTitle } from '@/components/site/ui';

import {
  extractToc,
  getAllGuides,
  getGuideCategories,
  getGuidePage,
} from '@/config/guides-content';
import { locales } from '@/config/locale';

export const dynamic = 'force-static';

type Params = { locale: string };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale } = await params;
  const zh = locale === 'zh';
  return buildPageMetadata({
    titleTopic: zh ? '站内搜索' : 'Search',
    description: zh
      ? '按首领名称、文章标题和章节标题搜索《影之刃零》资料。'
      : 'Search Phantom Blade Zero guides by boss, article title, or section heading.',
    path: '/search',
    locale,
    noIndex: true,
  });
}

function buildSearchDocuments(locale: string): SearchDocument[] {
  const categoryNames = new Map(
    getGuideCategories(locale).map((category) => [
      category.slug,
      category.title,
    ])
  );

  return getAllGuides(locale).flatMap((guide) => {
    const page = getGuidePage(guide.slugs, locale);
    if (!page) return [];
    return [
      {
        title: guide.title,
        description: guide.description,
        category: categoryNames.get(guide.category) ?? guide.category,
        href: guide.href,
        headings: extractToc(page.content).map(({ id, label }) => ({
          id,
          label,
        })),
      },
    ];
  });
}

export default async function SearchPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale } = await params;
  const zh = locale === 'zh';
  const documents = buildSearchDocuments(locale);

  return (
    <PageRoot>
      <PageFrame
        activeHref="/search"
        locale={locale}
        mode="wide"
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          { label: zh ? '搜索' : 'Search', href: '/search' },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={zh ? '站内检索' : 'Site search'}
          title={zh ? '搜索攻略与章节' : 'Search guides and sections'}
        />
        <Suspense
          fallback={
            <p className="text-site-on-surface-variant mt-8">
              {zh ? '正在加载搜索…' : 'Loading search…'}
            </p>
          }
        >
          <SiteSearch documents={documents} locale={locale} />
        </Suspense>
      </PageFrame>
    </PageRoot>
  );
}
