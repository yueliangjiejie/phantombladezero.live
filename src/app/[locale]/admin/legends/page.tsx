import type { Metadata } from 'next';
import { LegendsModeration } from '@/components/site/LegendsModeration';
import { SiteShell } from '@/components/site/SiteShell';
import { setRequestLocale } from 'next-intl/server';

import { locales } from '@/config/locale';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: 'Legends moderation',
  robots: { index: false, follow: false },
};

export default async function ModerationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <SiteShell locale={locale}>
      <LegendsModeration locale={locale} />
    </SiteShell>
  );
}
