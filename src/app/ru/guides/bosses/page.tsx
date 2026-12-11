import Link from 'next/link';

import {
  LocalizedBossHub,
  localizedBossHubMetadata,
} from '@/components/site/LocalizedGuide';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedBossHubMetadata('ru');
}
export default function Page() {
  return (
    <>
      <LocalizedBossHub locale="ru" />
      {/* Russian-only entry to /ru/guides/triple-threat. Kept beside the
          shared localized hub so the hub component and other locales stay
          untouched. */}
      <section className="mx-auto w-full max-w-3xl px-4 pb-12">
        <h2 className="text-lg font-semibold">
          «Тройная угроза»: босс и задание одним гайдом
        </h2>
        <p className="mt-2 text-sm leading-relaxed">
          Трёхликая марионетка — необязательный четвёртый бой из 61, но само
          задание «Тройная угроза» обязательно для истинной концовки.{' '}
          <Link
            href="/ru/guides/triple-threat"
            className="font-medium underline underline-offset-4"
          >
            Гайд «Тройная угроза»: все три этапа и награда
          </Link>
          .
        </p>
      </section>
    </>
  );
}
