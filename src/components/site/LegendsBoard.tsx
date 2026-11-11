'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';

import { legendsCopy } from '@/config/legends-copy';
import { NEWS_COPY, NEWS_LOCALES } from '@/config/news-locales';
import type { LegendEntry } from '@/shared/lib/legends';

import { ShareActions } from './ShareActions';

type WallEntry = LegendEntry & { high: boolean };

async function prepareScreenshot(file: File, tooLarge: string): Promise<File> {
  if (file.size <= 250_000) return file;
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / image.width);
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas
      .getContext('2d')
      ?.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.8, 0.65, 0.5]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', quality)
      );
      if (blob && blob.size <= 250_000)
        return new File([blob], 'score.jpg', { type: 'image/jpeg' });
    }
    throw new Error(tooLarge);
  } finally {
    image.close();
  }
}

export function LegendsBoard({
  locale,
  shareUrl,
}: {
  locale: string;
  shareUrl: string;
}) {
  const copy = legendsCopy(locale);
  const numberLocale =
    locale === 'pt' ? 'pt-BR' : locale === 'zh' ? 'zh-CN' : locale;
  const [wall, setWall] = useState<WallEntry[]>([]);
  const [board, setBoard] = useState<'all' | 'daily'>('all');
  const [page, setPage] = useState(1);
  const [ranked, setRanked] = useState<LegendEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [reset, setReset] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fieldStyle = {
    background: 'var(--site-surface-container)',
    color: 'var(--site-on-surface)',
  };

  useEffect(() => {
    fetch('/api/legends', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => setWall(data.entries ?? []))
      .catch(() => setNotice(copy.wallUnavailable));
  }, [copy.wallUnavailable]);

  useEffect(() => {
    fetch(`/api/legends?board=${board}&page=${page}`, { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => {
        setRanked(data.entries ?? []);
        setTotal(data.total ?? 0);
        setReset(data.nextReset ?? null);
      })
      .catch(() => setRanked([]));
  }, [board, page]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setNotice('');
    try {
      const proof = data.get('proof');
      if (proof instanceof File && proof.size > 0)
        data.set(
          'proof',
          await prepareScreenshot(proof, copy.screenshotTooLarge)
        );
      const response = await fetch('/api/legends', {
        method: 'POST',
        body: data,
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(copy.apiErrors[result.error] ?? copy.submissionError);
      form.reset();
      setNotice(copy.submitSuccess);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : copy.submissionError);
    } finally {
      setSubmitting(false);
    }
  }

  const card =
    'border border-site-outline-variant bg-site-surface-container p-4 md:p-5';
  return (
    <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-8 sm:px-6 md:py-12">
      <header className="space-y-3">
        <p className="text-site-primary text-xs tracking-[.22em] uppercase">
          {copy.eyebrow}
        </p>
        <h1 className="text-site-on-surface text-4xl md:text-6xl">
          {copy.title}
        </h1>
        <p className="text-site-on-surface-variant max-w-3xl leading-7">
          {copy.intro}
        </p>
        <nav
          aria-label={copy.languages}
          className="flex flex-wrap gap-x-4 gap-y-1 text-sm"
        >
          {[
            { code: 'en', label: 'English' },
            { code: 'zh', label: '简体中文' },
            ...NEWS_LOCALES.map((code) => ({
              code,
              label: NEWS_COPY[code].language,
            })),
          ].map(({ code, label }) => (
            <Link
              key={code}
              href={code === 'en' ? '/legends' : `/${code}/legends`}
              hrefLang={code === 'pt' ? 'pt-BR' : code}
              aria-current={locale === code ? 'page' : undefined}
              className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <ShareActions
        url={shareUrl}
        title={`Phantom Blade Zero · ${copy.title}`}
        locale={locale}
        kind="legends"
      />

      <section aria-labelledby="wall-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-site-primary text-xs tracking-[.2em] uppercase">
              {copy.wallEyebrow}
            </p>
            <h2
              id="wall-title"
              className="text-site-on-surface text-2xl md:text-3xl"
            >
              {copy.wallTitle}
            </h2>
          </div>
        </div>
        {wall.length === 0 ? (
          <div className={card}>{copy.wallEmpty}</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {wall.map((entry) => (
              <article key={entry.id} className={`${card} min-w-0`}>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <strong className="text-site-on-surface break-all">
                    {entry.name}
                  </strong>
                  {entry.badge === 'gacha' && (
                    <span
                      className="border-site-primary text-site-primary border px-2 py-0.5 text-xs"
                      title={
                        locale === 'zh'
                          ? '自报集齐抽卡图鉴（未经验证）'
                          : 'Self-reported card collection completion (unverified)'
                      }
                    >
                      🎴 {locale === 'zh' ? '集卡完成' : 'Card collector'}
                    </span>
                  )}
                  {entry.high && (
                    <span className="border-site-primary text-site-primary border px-2 py-0.5 text-xs">
                      {copy.highScore}
                    </span>
                  )}
                </div>
                <p className="text-site-on-surface-variant break-words whitespace-pre-wrap">
                  {entry.message}
                </p>
                {entry.score !== null && (
                  <p className="text-site-primary mt-3 text-sm">
                    {copy.scoreLabel}:{' '}
                    {entry.score.toLocaleString(numberLocale)} ·{' '}
                    <a
                      className="underline"
                      href={`/api/legends/proof/${entry.id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {copy.viewScreenshot}
                    </a>
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section
        aria-labelledby="submit-title"
        className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      >
        <div>
          <h2 id="submit-title" className="text-site-on-surface text-2xl">
            {copy.submitTitle}
          </h2>
          <p className="text-site-on-surface-variant mt-2 leading-7">
            {copy.submitIntro}
          </p>
        </div>
        <form onSubmit={submit} className={`${card} grid min-w-0 gap-4`}>
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />
          <label className="grid gap-1 text-sm">
            {copy.name}
            <input
              name="name"
              style={fieldStyle}
              required
              minLength={2}
              maxLength={24}
              className="border-site-outline-strong bg-site-surface-container text-site-on-surface focus:border-site-primary min-h-11 w-full min-w-0 border px-3 outline-none"
            />
          </label>
          <label className="grid gap-1 text-sm">
            {copy.message}
            <textarea
              name="message"
              style={fieldStyle}
              required
              minLength={4}
              maxLength={300}
              rows={4}
              className="border-site-outline-strong bg-site-surface-container text-site-on-surface focus:border-site-primary w-full min-w-0 border p-3 outline-none"
            />
          </label>
          <label className="grid gap-1 text-sm">
            {copy.scoreOptional}
            <input
              name="score"
              style={fieldStyle}
              type="number"
              min="0"
              max="1000000000"
              step="1"
              className="border-site-outline-strong bg-site-surface-container text-site-on-surface focus:border-site-primary min-h-11 w-full min-w-0 border px-3 outline-none"
            />
          </label>
          <label className="grid gap-1 text-sm">
            {copy.proofLabel}
            <input
              name="proof"
              style={fieldStyle}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="border-site-outline-strong bg-site-surface-container text-site-on-surface file:bg-site-primary file:text-site-on-primary min-h-11 w-full min-w-0 border text-sm file:mr-3 file:min-h-11 file:border-0 file:px-3"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="badge"
              value="gacha"
              className="size-4 accent-current"
            />
            <span className="text-site-on-surface-variant">
              {locale === 'zh'
                ? '🎴 我已在抽卡图鉴集齐全部卡牌（自报，与成绩一样不经验证）'
                : '🎴 I completed the card collection mini-game (self-reported, unverified like scores)'}
            </span>
          </label>
          <button
            disabled={submitting}
            className="bg-site-primary text-site-on-primary min-h-11 px-5 font-semibold disabled:opacity-60"
          >
            {submitting ? copy.submitting : copy.submit}
          </button>
          {notice && (
            <p
              role="status"
              className="text-site-on-surface-variant text-sm break-words"
            >
              {notice}
            </p>
          )}
        </form>
      </section>

      <section aria-labelledby="ranks-title">
        <h2
          id="ranks-title"
          className="text-site-on-surface text-2xl md:text-3xl"
        >
          {copy.rankingTitle}
        </h2>
        <div
          className="mt-4 flex flex-wrap gap-2"
          role="tablist"
          aria-label={copy.rankingLabel}
        >
          {(['all', 'daily'] as const).map((kind) => (
            <button
              key={kind}
              role="tab"
              aria-selected={board === kind}
              onClick={() => {
                setBoard(kind);
                setPage(1);
              }}
              className={`min-h-11 border px-4 ${board === kind ? 'border-site-primary text-site-primary' : 'border-site-outline-variant text-site-on-surface'}`}
            >
              {kind === 'all' ? copy.allTime : copy.daily}
            </button>
          ))}
        </div>
        <p className="text-site-on-surface-variant mt-2 text-sm">
          {copy.rankingNote}
          {reset
            ? ` ${copy.nextReset}: ${new Date(reset).toLocaleString(numberLocale, { timeZone: 'Asia/Shanghai' })}`
            : ''}
        </p>
        <ol className="mt-4 grid gap-2">
          {ranked.map((entry, index) => (
            <li
              key={entry.id}
              className={`${card} flex min-w-0 flex-wrap items-center gap-3`}
            >
              <span className="text-site-primary w-10 shrink-0 font-bold">
                #{(page - 1) * 10 + index + 1}
              </span>
              <span className="min-w-0 flex-1 font-semibold break-all">
                {entry.name}
              </span>
              <span className="text-site-primary font-mono">
                {entry.score?.toLocaleString(numberLocale)}
              </span>
              <a
                href={`/api/legends/proof/${entry.id}`}
                target="_blank"
                rel="noreferrer"
                className="text-site-on-surface-variant min-h-11 content-center text-sm underline"
              >
                {copy.screenshot}
              </a>
            </li>
          ))}
          {ranked.length === 0 && <li className={card}>{copy.rankingEmpty}</li>}
        </ol>
        <div className="mt-4 flex items-center gap-3">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="border-site-outline-variant min-h-11 border px-4 disabled:opacity-40"
          >
            {copy.previous}
          </button>
          <span className="text-sm">
            {page} / {Math.max(1, Math.ceil(total / 10))}
          </span>
          <button
            disabled={page * 10 >= total}
            onClick={() => setPage(page + 1)}
            className="border-site-outline-variant min-h-11 border px-4 disabled:opacity-40"
          >
            {copy.next}
          </button>
        </div>
      </section>
    </div>
  );
}
