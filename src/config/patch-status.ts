/**
 * Single source of truth for "what build are we on".
 *
 * Update this file when S-GAME ships a patch, then redeploy. Everything that
 * quotes a build number or a "days since patch" figure reads from here, so the
 * derived numbers cannot drift the way hardcoded prose does.
 *
 * `verified` is a human claim ("we last checked upstream on this date"), not a
 * computed value — it must be bumped by hand when the check is actually done.
 */
export const PATCH_STATUS = {
  /** PC build string as shown in the game client. */
  buildPC: '1.0302256',
  /** PS5 stores report the same update under this number. */
  buildPS5: '1.302.289',
  /** ISO date the current build went live. */
  released: '2026-11-04',
  /** ISO date we last confirmed no newer patch exists. */
  verified: '2026-11-26',
  /** Deep-dive page that expands this status. */
  href: '/guides/news/patch-history',
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days between the current build's release and `now` (UTC day boundaries). */
export function daysSincePatch(now: Date = new Date()): number {
  const released = Date.parse(`${PATCH_STATUS.released}T00:00:00Z`);
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  return Math.max(0, Math.round((today - released) / DAY_MS));
}

/** "November 4, 2026" from an ISO date, without pulling in a date library. */
export function formatIsoDate(iso: string, locale: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: locale === 'zh' ? 'numeric' : 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
