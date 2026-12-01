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
      <aside className="mx-auto mt-10 max-w-5xl px-5 pb-6">
        <p className="text-sm leading-6 text-[#c7c0b2]">
          Новый разбор:{' '}
          <Link
            href="/ru/guides/triple-threat"
            className="font-semibold text-[#e3c174] underline underline-offset-4"
          >
            Phantom Blade Zero тройная угроза — как пройти тройной бой
          </Link>
        </p>
      </aside>
    </>
  );
}
