import { NewsHub, newsHubMetadata } from '@/components/site/LocalizedNews';
import Link from 'next/link';

export const dynamic = 'force-static';
export function generateMetadata() {
  return newsHubMetadata('ru');
}
export default function Page() {
  return (
    <>
      <NewsHub locale="ru" />
      <div className="mx-auto w-full max-w-3xl px-4 pb-12 pt-2">
        <Link
          className="text-sm font-medium underline underline-offset-4"
          href="/ru/guides/triple-threat"
        >
          Тройная угроза в Phantom Blade Zero: как пройти три боя и что дают
        </Link>
      </div>
    </>
  );
}
