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
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-10 sm:px-6 lg:px-8">
        <section
          aria-labelledby="ru-triple-threat-home"
          className="border-site-outline-strong bg-site-surface-container border p-5 sm:p-6"
        >
          <p className="site-mono text-site-primary">
            Тройная угроза · Triple Threat
          </p>
          <h2
            id="ru-triple-threat-home"
            className="text-site-on-surface mt-2 text-xl font-semibold"
          >
            «Тройная угроза»: Трёхликая марионетка
          </h2>
          <p className="text-site-on-surface-variant mt-2 text-sm leading-6">
            Отдельный разбор необязательного босса из задания «Тройная угроза»
            (Triple Threat): когда возвращаться, как уклоняться от чёрного дыма
            и что даёт первая победа.
          </p>
          <Link
            href="/ru/guides/bosses/three-faced-puppet"
            className="text-site-primary mt-3 inline-block py-1 text-sm font-medium hover:underline"
          >
            Читать гид: «Тройная угроза» и Трёхликая марионетка →
          </Link>
        </section>
      </div>
    </>
  );
}
