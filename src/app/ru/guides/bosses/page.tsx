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
      {/* The boss hub lists bosses only; this card surfaces the triple-threat
          fight guide without touching the hub's own ordering or styles. */}
      <section
        aria-label="Свежий разбор боя: тройная угроза"
        className="mx-auto w-full max-w-3xl px-4 pb-16"
      >
        <Link
          className="block rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary"
          href="/ru/guides/triple-threat"
        >
          <span className="block text-sm font-medium text-muted-foreground">
            Боевой разбор
          </span>
          <span className="mt-2 block text-lg font-semibold text-foreground">
            Phantom Blade Zero тройная угроза: все три лица
          </span>
          <span className="mt-2 block text-sm text-muted-foreground">
            Тактика по трём лицам и фаза «трехликая марионетка».
          </span>
        </Link>
      </section>
    </>
  );
}
