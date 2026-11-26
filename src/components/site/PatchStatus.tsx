import Link from 'next/link';

import {
  daysSincePatch,
  formatIsoDate,
  PATCH_STATUS,
} from '@/config/patch-status';

/**
 * Compact "what build are we on" strip.
 *
 * The point of showing a date and a day counter is that an answer engine can
 * only offer a snapshot from its training window; a build number plus a
 * last-checked date is the one thing a chat reply cannot keep current.
 */
export function PatchStatus({ locale = 'en' }: { locale?: string }) {
  const zh = locale === 'zh';
  const days = daysSincePatch();
  const released = formatIsoDate(PATCH_STATUS.released, locale);
  const verified = formatIsoDate(PATCH_STATUS.verified, locale);

  return (
    <section
      className="border-site-outline-variant bg-site-surface-low my-4 border px-4 py-3"
      aria-labelledby="patch-status-heading"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 id="patch-status-heading" className="site-mono text-site-outline">
            {zh ? '当前版本' : 'CURRENT BUILD'}
          </h2>
          <p className="text-site-on-surface mt-1 text-sm">
            <span className="site-mono font-medium">
              {PATCH_STATUS.buildPC}
            </span>
            <span className="text-site-on-surface-variant">
              {' · '}
              {zh ? `${released} 发布` : `released ${released}`}
              {' · '}
              {zh
                ? `已 ${days} 天没有新补丁`
                : `${days} ${days === 1 ? 'day' : 'days'} without a newer patch`}
            </span>
          </p>
          <p className="text-site-outline mt-1 text-xs">
            {zh
              ? `核验于 ${verified}。PS5 端同一更新编号为 ${PATCH_STATUS.buildPS5}。`
              : `Checked ${verified}. PS5 stores number the same update ${PATCH_STATUS.buildPS5}.`}
          </p>
        </div>
        <Link
          href={zh ? `/zh${PATCH_STATUS.href}` : PATCH_STATUS.href}
          className="text-site-primary -my-1 inline-block shrink-0 py-1 text-sm hover:underline"
        >
          {zh ? '补丁时间线与影响 →' : 'Patch timeline and impact →'}
        </Link>
      </div>
    </section>
  );
}

/**
 * Just the day count, for prose such as "this build has stood for **<PatchAge /> days**".
 * Rendered at build time, so it is correct as of the deploy rather than as of the
 * moment the sentence was typed.
 */
export function PatchAge() {
  return <span className="tabular-nums">{daysSincePatch()}</span>;
}
