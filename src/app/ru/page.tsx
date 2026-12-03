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
      {/* Entry point for the triple-threat fight guide, kept outside the hub so
          the existing homepage ordering is unchanged. */}
      <section
        aria-label="Новый гид: тройная угроза"
        className="mx-auto w-full max-w-3xl px-4 pb-16"
      >
        <Link
          className="block rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary"
          href="/ru/guides/triple-threat"
        >
          <span className="block text-sm font-medium text-muted-foreground">
            Новый гид по боссу
          </span>
          <span className="mt-2 block text-lg font-semibold text-foreground">
            Phantom Blade Zero тройная угроза: как пройти бой
          </span>
          <span className="mt-2 block text-sm text-muted-foreground">
            Условия запуска, разбор трёх лиц и ускоренный план реванша.
          </span>
        </Link>
      </section>
    </>
  );
}
