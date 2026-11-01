import { notFound } from 'next/navigation';
import {
  LocalizedGuide,
  localizedGuideMetadata,
} from '@/components/site/LocalizedGuide';

import {
  localizedGuideSlug,
  localizedGuideStaticParams,
} from '@/config/news-locales';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = localizedGuideStaticParams;
type Params = Promise<{ category: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { category, slug } = await params;
  const published = localizedGuideSlug(category, slug);
  if (!published) notFound();
  return localizedGuideMetadata('pt', published);
}

export default async function Page({ params }: { params: Params }) {
  const { category, slug } = await params;
  const published = localizedGuideSlug(category, slug);
  if (!published) notFound();
  return <LocalizedGuide locale="pt" slug={published} />;
}
