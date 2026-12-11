import Link from 'next/link';

import { NewsHub, newsHubMetadata } from '@/components/site/LocalizedNews';

export const dynamic = 'force-static';
export function generateMetadata() {
  return newsHubMetadata('ru');
}
export default function Page() {
  return (
    <>
      <NewsHub locale="ru" />
      {/* Russian-only entry to /ru/guides/triple-threat. Rendered here
          instead of inside the shared localized hub component so the
          output of every other locale's pages stays unchanged. */}
      <section className="mx-auto w-full max-w-3xl px-4 pb-12">
        <h2 className="text-lg font-semibold">
          Тройная угроза в Phantom Blade Zero
        </h2>
        <p className="mt-2 text-sm leading-relaxed">
          «Тройная угроза» (Triple Threat) — побочная цепочка из трёх этапов
          вокруг трёхликой марионетки: первая встреча у колокола Леди
          Раскола, сбор цветов памяти в Мираж-Поместье и повторный бой.{' '}
          <Link
            href="/ru/guides/triple-threat"
            className="font-medium underline underline-offset-4"
          >
            Гайд «Тройная угроза»: что это, как пройти и награда
          </Link>
          .
        </p>
      </section>
    </>
  );
}
