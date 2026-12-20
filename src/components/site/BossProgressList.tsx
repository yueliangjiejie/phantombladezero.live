'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { track } from '@/components/site/PlayerTools';
import { Check } from 'lucide-react';

import { BOSS_REGIONS, BOSS_TOTAL, BOSSES } from '@/config/bosses-data';

const STORAGE_KEY = 'pbz:boss-progress:v1';

type Filter = 'all' | 'remaining' | 'guided';

/**
 * Boss progression tracker.
 *
 * This is the part a chat answer cannot do: an assistant can recite the boss
 * order, but it cannot know which ones you have already beaten. The full table
 * with notes stays in the MDX body below this component — this block only adds
 * per-boss state on top of it.
 *
 * All 61 rows render on the server so the list is crawlable; the localStorage
 * read happens after mount and only flips the tick marks.
 */
export function BossProgressList({ locale = 'en' }: { locale?: string }) {
  const zh = locale === 'zh';
  const [done, setDone] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setDone(parsed.filter((v): v is number => typeof v === 'number'));
        }
      }
    } catch {
      // Corrupt payload or storage blocked in private mode: start clean.
    }
    setHydrated(true);
  }, []);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    []
  );

  const doneSet = useMemo(() => new Set(done), [done]);

  const persist = (next: number[]) => {
    setDone(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Quota or private mode: keep the in-memory state, skip persistence.
    }
  };

  const toggle = (n: number) => {
    track('boss_toggle');
    persist(done.includes(n) ? done.filter((x) => x !== n) : [...done, n]);
  };

  const reset = () => {
    persist([]);
    setConfirmReset(false);
    if (resetTimer.current) clearTimeout(resetTimer.current);
  };

  const armReset = () => {
    if (confirmReset) {
      reset();
      return;
    }
    setConfirmReset(true);
    resetTimer.current = setTimeout(() => setConfirmReset(false), 4000);
  };

  const visible = BOSSES.filter((b) => {
    if (
      query.trim() &&
      ![
        b.en,
        b.zh,
        String(b.n),
        ...BOSS_REGIONS.filter((r) => r.key === b.region).flatMap((r) => [
          r.zh,
          r.en,
        ]),
      ].some((v) => v.toLowerCase().includes(query.trim().toLowerCase()))
    )
      return false;
    if (region !== 'all' && b.region !== region) return false;
    if (filter === 'remaining') return !doneSet.has(b.n);
    if (filter === 'guided') return Boolean(b.guide);
    return true;
  });

  const grouped = BOSS_REGIONS.map((r) => ({
    region: r,
    items: visible.filter((b) => b.region === r.key),
  })).filter((g) => g.items.length > 0);

  const doneCount = BOSSES.reduce(
    (acc, b) => (doneSet.has(b.n) ? acc + 1 : acc),
    0
  );
  const pct = Math.round((doneCount / BOSS_TOTAL) * 100);
  const nextUp = BOSSES.find((b) => !doneSet.has(b.n));

  const FILTERS: { key: Filter; label: string }[] = [
    { key: 'all', label: zh ? '全部' : 'All' },
    { key: 'remaining', label: zh ? '未击败' : 'Remaining' },
    { key: 'guided', label: zh ? '有攻略' : 'With guide' },
  ];

  return (
    <section
      id="tracker"
      className="border-site-outline-strong bg-site-surface-container mb-10 border p-5 sm:p-6"
      aria-labelledby="boss-progress-heading"
    >
      <p className="site-mono text-site-primary">
        {zh ? '进度追踪' : 'PROGRESS TRACKER'}
      </p>
      <h2
        id="boss-progress-heading"
        className="text-site-on-surface mt-2 text-xl font-semibold"
      >
        {zh ? '你打到第几个了？' : 'How far have you got?'}
      </h2>
      <p className="text-site-on-surface-variant mt-2 text-sm leading-6">
        {zh
          ? '勾选已经击败的 BOSS，进度只存在这台设备的浏览器里，不会上传。下方按区域列出的注释表是参考资料，两处名单相同。'
          : 'Tick off the bosses you have beaten. Progress stays in this browser and is never uploaded. The annotated tables further down cover the same fights in more detail.'}
      </p>

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-site-on-surface text-sm" aria-live="polite">
            <span className="text-2xl font-semibold tabular-nums">
              {doneCount}
            </span>
            <span className="text-site-on-surface-variant">
              {' / '}
              {BOSS_TOTAL}
            </span>
          </p>
          <p className="site-mono text-site-outline tabular-nums">{pct}%</p>
        </div>
        <div
          role="progressbar"
          aria-valuenow={doneCount}
          aria-valuemin={0}
          aria-valuemax={BOSS_TOTAL}
          aria-label={zh ? 'BOSS 进度' : 'Boss progress'}
          className="bg-site-outline-variant mt-2 h-1.5 w-full overflow-hidden"
        >
          <div
            className="bg-site-primary h-full transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        {hydrated && nextUp && (
          <p className="text-site-on-surface-variant mt-3 text-sm">
            {zh ? '下一个未击败：' : 'Next unbeaten: '}
            <span className="text-site-on-surface font-medium">
              #{nextUp.n} {zh ? nextUp.zh : nextUp.en}
            </span>
            {nextUp.guide && (
              <>
                {' · '}
                <Link
                  href={zh ? `/zh${nextUp.guide}` : nextUp.guide}
                  className="text-site-primary -my-1 inline-block py-1 hover:underline"
                >
                  {zh ? '看攻略' : 'Read the guide'}
                </Link>
              </>
            )}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`min-h-11 border px-3 text-sm font-medium transition-colors ${
                filter === f.key
                  ? 'border-site-primary bg-site-primary text-site-on-primary'
                  : 'border-site-outline-strong text-site-on-surface hover:border-site-primary hover:text-site-primary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          className="border-site-outline-strong bg-site-surface min-h-11 w-full min-w-0 border px-3 text-sm"
          type="search"
          aria-label={zh ? '搜索首领或区域' : 'Search bosses or regions'}
          placeholder={
            zh
              ? '英文名、序号或区域，例如溪谷平原'
              : 'Name, number or region, e.g. Zuo Shang'
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onBlur={() => {
            if (query.trim()) track('boss_search');
          }}
        />
        <span aria-live="polite">
          {visible.length} {zh ? '场匹配' : 'matches'}
        </span>
        <select
          aria-label={zh ? '按区域筛选' : 'Filter by region'}
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="border-site-outline-strong bg-site-surface text-site-on-surface min-h-11 border px-3 text-sm"
        >
          <option value="all">{zh ? '全部区域' : 'All regions'}</option>
          {BOSS_REGIONS.map((r) => (
            <option key={r.key} value={r.key}>
              {zh ? r.zh : r.en}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={armReset}
          className="text-site-outline hover:text-site-error min-h-11 px-2 text-sm underline-offset-4 hover:underline sm:ml-auto"
        >
          {confirmReset
            ? zh
              ? '再点一次确认清空'
              : 'Click again to clear'
            : zh
              ? '重置进度'
              : 'Reset progress'}
        </button>
      </div>

      <div className="mt-6 space-y-6">
        {grouped.map((g) => (
          <div key={g.region.key}>
            <h3 className="site-mono text-site-outline">
              {zh ? g.region.zh : g.region.en}
            </h3>
            <ul className="mt-2 grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((b) => {
                const isDone = doneSet.has(b.n);
                return (
                  <li
                    key={b.n}
                    className={`flex items-stretch border-b transition-colors ${
                      isDone
                        ? 'border-site-primary-dim bg-site-surface-low'
                        : 'border-site-outline-variant hover:bg-site-surface-low'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={isDone}
                      onClick={() => toggle(b.n)}
                      className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 px-2 py-1 text-left"
                    >
                      <span
                        aria-hidden
                        className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
                          isDone
                            ? 'border-site-primary bg-site-primary text-site-on-primary'
                            : 'border-site-outline-strong'
                        }`}
                      >
                        {isDone && <Check size={11} strokeWidth={3} />}
                      </span>
                      <span className="site-mono text-site-outline shrink-0 text-xs tabular-nums">
                        {String(b.n).padStart(2, '0')}
                      </span>
                      <span
                        className={`min-w-0 flex-1 text-[13px] leading-5 break-words ${
                          isDone
                            ? 'text-site-on-surface-variant line-through'
                            : 'text-site-on-surface'
                        }`}
                        title={zh ? b.zh : b.en}
                      >
                        {zh ? b.zh : b.en}
                      </span>
                    </button>
                    {b.guide && (
                      <Link
                        href={zh ? `/zh${b.guide}` : b.guide}
                        aria-label={
                          zh
                            ? `阅读 ${b.zh} 攻略`
                            : `Read the ${b.en} boss guide`
                        }
                        className="text-site-primary border-site-outline-variant flex min-h-11 min-w-11 items-center justify-center border-l text-xs"
                      >
                        →
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {grouped.length === 0 && (
          <p className="text-site-on-surface-variant text-sm">
            {zh
              ? '当前筛选下没有 BOSS。换个筛选条件试试。'
              : 'No bosses match this filter. Try a different one.'}
          </p>
        )}
      </div>

      <p className="text-site-outline mt-6 text-xs leading-5">
        {zh
          ? '进度存在本地，换设备或清理浏览器数据后会重置。'
          : 'Progress is local to this browser and resets if you clear site data or switch devices.'}
      </p>
    </section>
  );
}
