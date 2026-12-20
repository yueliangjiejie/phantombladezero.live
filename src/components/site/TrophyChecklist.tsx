'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { track } from '@/components/site/PlayerTools';
import { Check } from 'lucide-react';

import { TROPHIES, TROPHY_TOTAL } from '@/config/trophies-data';

const STORAGE_KEY = 'pbz:trophy-progress:v1';

type Filter = 'all' | 'remaining' | 'missable';

/**
 * Trophy checklist.
 *
 * The answer engine can list all 36 trophies; what it cannot do is remember
 * which seven missables you have already passed the point of no return on.
 * Rows render on the server (so the names stay crawlable) and only the tick
 * marks come from localStorage after mount.
 *
 * Deliberately no tier grouping: the published source reports 1/3/14/18 by
 * tier, while this site's compiled tables place 4 in Gold and 15 in Silver.
 * Per-trophy tiers cannot be verified, so the checklist tracks them without
 * asserting a breakdown the source does not confirm. Tier data is still in
 * trophies-data.ts for future use.
 */
export function TrophyChecklist({ locale = 'en' }: { locale?: string }) {
  const zh = locale === 'zh';
  const [done, setDone] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setDone(parsed.filter((v): v is string => typeof v === 'string'));
        }
      }
    } catch {
      // Corrupt payload or storage blocked: start clean.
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

  const persist = (next: string[]) => {
    setDone(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Quota or private mode: keep in-memory state.
    }
  };

  const toggle = (name: string) => {
    track('trophy_toggle');
    persist(
      done.includes(name) ? done.filter((x) => x !== name) : [...done, name]
    );
  };

  const armReset = () => {
    if (confirmReset) {
      persist([]);
      setConfirmReset(false);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      return;
    }
    setConfirmReset(true);
    resetTimer.current = setTimeout(() => setConfirmReset(false), 4000);
  };

  const visible = TROPHIES.filter((t) => {
    if (filter === 'remaining') return !doneSet.has(t.name);
    if (filter === 'missable') return t.missable;
    return true;
  });

  const doneCount = TROPHIES.reduce(
    (acc, t) => (doneSet.has(t.name) ? acc + 1 : acc),
    0
  );
  const pct = Math.round((doneCount / TROPHY_TOTAL) * 100);
  const missableLeft = TROPHIES.filter(
    (t) => t.missable && !doneSet.has(t.name)
  ).length;

  const FILTERS: { key: Filter; label: string }[] = [
    { key: 'all', label: zh ? '全部' : 'All' },
    { key: 'remaining', label: zh ? '未获得' : 'Remaining' },
    { key: 'missable', label: zh ? '可错过' : 'Missable' },
  ];

  return (
    <section
      className="border-site-outline-strong bg-site-surface-container mb-10 border p-5 sm:p-6"
      aria-labelledby="trophy-checklist-heading"
    >
      <p className="site-mono text-site-primary">
        {zh ? '奖杯追踪' : 'TROPHY CHECKLIST'}
      </p>
      <h2
        id="trophy-checklist-heading"
        className="text-site-on-surface mt-2 text-xl font-semibold"
      >
        {zh ? '你已经拿到哪几个？' : 'Which ones have you got?'}
      </h2>
      <p className="text-site-on-surface-variant mt-2 text-sm leading-6">
        {zh
          ? '勾选已获得的奖杯，进度只存在这台设备的浏览器里。7 个可错过奖杯单独标出，漏掉就得重开存档。'
          : 'Tick off what you have earned; progress stays in this browser. The 7 missable trophies are flagged separately — miss one and you need a new save.'}
      </p>

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-site-on-surface text-sm" aria-live="polite">
            <span className="text-2xl font-semibold tabular-nums">
              {doneCount}
            </span>
            <span className="text-site-on-surface-variant">
              {' / '}
              {TROPHY_TOTAL}
            </span>
          </p>
          <p className="site-mono text-site-outline tabular-nums">{pct}%</p>
        </div>
        <div
          role="progressbar"
          aria-valuenow={doneCount}
          aria-valuemin={0}
          aria-valuemax={TROPHY_TOTAL}
          aria-label={zh ? '奖杯进度' : 'Trophy progress'}
          className="bg-site-outline-variant mt-2 h-1.5 w-full overflow-hidden"
        >
          <div
            className="bg-site-primary h-full transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        {hydrated && missableLeft > 0 && (
          <p className="text-site-on-surface-variant mt-3 text-sm">
            {zh ? '还有 ' : 'Still open: '}
            <span className="text-site-primary font-medium tabular-nums">
              {missableLeft}
            </span>
            {zh ? ' 个可错过奖杯没勾。' : ' missable trophies unclaimed.'}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={zh ? '筛选' : 'Filter'}
        >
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

      <ul className="mt-6 grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((t) => {
          const isDone = doneSet.has(t.name);
          return (
            <li
              key={t.name}
              className={`flex items-stretch border-b transition-colors ${
                isDone
                  ? 'border-site-primary-dim bg-site-surface-low'
                  : 'border-site-outline-variant hover:bg-site-surface-low'
              }`}
            >
              <button
                type="button"
                aria-pressed={isDone}
                onClick={() => toggle(t.name)}
                className="flex min-h-11 flex-1 items-center gap-2.5 px-2 py-1 text-left"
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
                <span
                  className={`min-w-0 flex-1 text-[13px] leading-5 ${
                    isDone
                      ? 'text-site-on-surface-variant line-through'
                      : 'text-site-on-surface'
                  }`}
                >
                  {t.name}
                </span>
                {t.missable && (
                  <span className="text-site-error site-mono shrink-0 text-[10px] uppercase">
                    {zh ? '可错过' : 'missable'}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {visible.length === 0 && (
        <p className="text-site-on-surface-variant mt-2 text-sm">
          {zh
            ? '当前筛选下没有奖杯。换个筛选条件试试。'
            : 'No trophies match this filter. Try a different one.'}
        </p>
      )}

      <p className="text-site-outline mt-6 text-xs leading-5">
        {zh
          ? '进度存在本地，换设备或清理浏览器数据后会重置。解锁条件见下方完整列表。'
          : 'Progress is local to this browser and resets if you clear site data. Unlock conditions are in the full list below.'}
      </p>
    </section>
  );
}
