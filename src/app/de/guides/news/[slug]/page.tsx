import {
  NewsArticle,
  newsArticleMetadata,
} from '@/components/site/LocalizedNews';

import { NEWS_SLUGS } from '@/config/news-locales';

export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams() {
  return NEWS_SLUGS.map((slug) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return newsArticleMetadata('de', slug);
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <NewsArticle locale="de" slug={slug} />;
}
