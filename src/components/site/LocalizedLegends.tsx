import type { Metadata } from 'next';

import { legendsCopy } from '@/config/legends-copy';
import type { NewsLocale } from '@/config/news-locales';
import { localizedUrl } from '@/shared/lib/seo';

import { LegendsBoard } from './LegendsBoard';

export function localizedLegendsMetadata(locale: NewsLocale): Metadata {
  const copy = legendsCopy(locale);
  return {
    title: `${copy.title} · Phantom Blade Zero`,
    description: copy.intro,
    alternates: { canonical: localizedUrl('/legends', locale) },
    robots: { index: false, follow: false },
  };
}

export function LocalizedLegends({ locale }: { locale: NewsLocale }) {
  return (
    <main>
      <LegendsBoard
        locale={locale}
        shareUrl={localizedUrl('/legends', locale)}
      />
    </main>
  );
}
