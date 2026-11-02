import type { Metadata } from 'next';
import { LegendsBoard } from '@/components/site/LegendsBoard';
import { SiteShell } from '@/components/site/SiteShell';
import { setRequestLocale } from 'next-intl/server';

import { locales } from '@/config/locale';
import { localizedUrl } from '@/shared/lib/seo';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === 'zh'
        ? '传奇 · 玩家留言与自报成绩'
        : 'Legends · Player messages and self-reported scores',
    robots: { index: false, follow: false },
    alternates: { canonical: localizedUrl('/legends', locale) },
  };
}

export default async function LegendsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <SiteShell activeHref="/legends" locale={locale}>
      <LegendsBoard
        locale={locale}
        shareUrl={localizedUrl('/legends', locale)}
      />
    </SiteShell>
  );
}
