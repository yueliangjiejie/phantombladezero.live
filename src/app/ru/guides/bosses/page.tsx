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
      <div className="mx-auto w-full max-w-3xl px-4 pt-2 pb-12">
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
