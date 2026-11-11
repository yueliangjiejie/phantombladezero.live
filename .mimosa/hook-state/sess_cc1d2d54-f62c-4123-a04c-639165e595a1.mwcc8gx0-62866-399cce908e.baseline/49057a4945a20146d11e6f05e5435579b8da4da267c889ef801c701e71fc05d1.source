import { notFound } from 'next/navigation';
import {
  LocalizedGuide,
  localizedGuideMetadata,
} from '@/components/site/LocalizedGuide';

import {
  LOCALIZED_UTILITY_SLUGS,
  localizedUtilitySlug,
} from '@/config/news-locales';

export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALIZED_UTILITY_SLUGS.map((utility) => ({ utility }));
}
type Params = Promise<{ utility: string }>;
export async function generateMetadata({ params }: { params: Params }) {
  const slug = localizedUtilitySlug((await params).utility);
  if (!slug) notFound();
  return localizedGuideMetadata('es', slug);
}
export default async function Page({ params }: { params: Params }) {
  const slug = localizedUtilitySlug((await params).utility);
  if (!slug) notFound();
  return <LocalizedGuide locale="es" slug={slug} />;
}
