import {
  LocalizedBossHub,
  localizedBossHubMetadata,
} from '@/components/site/LocalizedGuide';
import Link from 'next/link';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedBossHubMetadata('ru');
}
export default function Page() {
  return (
    <>
      <LocalizedBossHub locale="ru" />
      <div className="mx-auto w-full max-w-3xl px-4 pb-12 pt-2">
        <Link
          className="text-sm font-medium underline underline-offset-4"
          href="/ru/guides/triple-threat"
        >
          Тройная угроза: как пройти три боя с Трёхликой марионеткой
        </Link>
      </div>
    </>
  );
}
