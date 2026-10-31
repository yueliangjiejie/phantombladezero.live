'use client';

import { useEffect, useState, type FormEvent } from 'react';

import type { LegendEntry } from '@/shared/lib/legends';

import { ShareActions } from './ShareActions';

type WallEntry = LegendEntry & { high: boolean };

async function prepareScreenshot(file: File): Promise<File> {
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
    throw new Error('Screenshot is too large after compression');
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
  const zh = locale === 'zh';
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
      .catch(() =>
        setNotice(
          zh ? '留言墙暂时无法加载。' : 'Wall is temporarily unavailable.'
        )
      );
  }, [zh]);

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
        data.set('proof', await prepareScreenshot(proof));
      const response = await fetch('/api/legends', {
        method: 'POST',
        body: data,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Submission failed');
      form.reset();
      setNotice(
        zh
          ? '已提交，审核通过后会出现在留言墙和榜单。'
          : 'Submitted. It will appear after review.'
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Submission failed');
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
          Community · Legends
        </p>
        <h1 className="text-site-on-surface text-4xl md:text-6xl">
          {zh ? '传奇' : 'Legends'}
        </h1>
        <p className="text-site-on-surface-variant max-w-3xl leading-7">
          {zh
            ? '展示你的战绩，也留下你的游玩故事。这里的成绩由玩家自报并附截图，本站未与游戏数据连接，无法验证成绩真实性。'
            : 'Show your score or share your story. Scores are player-reported with screenshots; this fan site cannot verify them against game data.'}
        </p>
      </header>
      <ShareActions
        url={shareUrl}
        title={zh ? '影之刃零传奇' : 'Phantom Blade Zero Legends'}
        locale={locale}
        kind="legends"
      />

      <section aria-labelledby="wall-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-site-primary text-xs tracking-[.2em] uppercase">
              Message wall
            </p>
            <h2
              id="wall-title"
              className="text-site-on-surface text-2xl md:text-3xl"
            >
              {zh ? '玩家留言墙' : 'Player message wall'}
            </h2>
          </div>
          <span className="text-site-on-surface-variant text-sm">
            {zh
              ? '高分池 / 普通池约 7:3 轮换'
              : 'High-score / regular rotation ~7:3'}
          </span>
        </div>
        {wall.length === 0 ? (
          <div className={card}>
            {zh
              ? '还没有通过审核的留言。欢迎成为第一位。'
              : 'No approved messages yet. Be the first.'}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {wall.map((entry) => (
              <article key={entry.id} className={`${card} min-w-0`}>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <strong className="text-site-on-surface break-all">
                    {entry.name}
                  </strong>
                  {entry.high && (
                    <span className="border-site-primary text-site-primary border px-2 py-0.5 text-xs">
                      {zh ? '高分展示' : 'High-score spotlight'}
                    </span>
                  )}
                </div>
                <p className="text-site-on-surface-variant break-words whitespace-pre-wrap">
                  {entry.message}
                </p>
                {entry.score !== null && (
                  <p className="text-site-primary mt-3 text-sm">
                    {zh ? '自报成绩' : 'Self-reported score'}:{' '}
                    {entry.score.toLocaleString()} ·{' '}
                    <a
                      className="underline"
                      href={`/api/legends/proof/${entry.id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {zh ? '查看截图' : 'View screenshot'}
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
            {zh ? '留下你的足迹' : 'Leave your mark'}
          </h2>
          <p className="text-site-on-surface-variant mt-2 leading-7">
            {zh
              ? '只想聊天？成绩和截图都可以留空。想上榜？填入数字成绩，并上传游戏截图。每位访客 24 小时最多提交 3 次，内容审核后公开。'
              : 'Just want to talk? Leave score and screenshot empty. To enter the ranks, add a numeric score and game screenshot. Up to three submissions per visitor in 24 hours; posts are reviewed before publication.'}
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
            {zh ? '昵称' : 'Name'}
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
            {zh ? '留言' : 'Message'}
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
            {zh ? '自报成绩（可选）' : 'Self-reported score (optional)'}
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
            {zh
              ? '成绩截图（填成绩时必需，PNG/JPEG/WebP，≤250 KB）'
              : 'Score screenshot (required with score, PNG/JPEG/WebP, ≤250 KB)'}
            <input
              name="proof"
              style={fieldStyle}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="border-site-outline-strong bg-site-surface-container text-site-on-surface file:bg-site-primary file:text-site-on-primary min-h-11 w-full min-w-0 border text-sm file:mr-3 file:min-h-11 file:border-0 file:px-3"
            />
          </label>
          <button
            disabled={submitting}
            className="bg-site-primary text-site-on-primary min-h-11 px-5 font-semibold disabled:opacity-60"
          >
            {submitting
              ? zh
                ? '提交中…'
                : 'Submitting…'
              : zh
                ? '提交留言'
                : 'Submit'}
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
          {zh ? '传奇榜' : 'Legends rankings'}
        </h2>
        <div
          className="mt-4 flex flex-wrap gap-2"
          role="tablist"
          aria-label={zh ? '榜单' : 'Rankings'}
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
              {kind === 'all'
                ? zh
                  ? '历史总榜'
                  : 'All-time'
                : zh
                  ? '每日榜'
                  : 'Daily'}
            </button>
          ))}
        </div>
        <p className="text-site-on-surface-variant mt-2 text-sm">
          {zh
            ? '每日榜按北京时间 20:00 切换榜期，最多展示前 100 名。成绩均为玩家自报，未经游戏验证。'
            : 'The daily board resets at 20:00 Beijing time; up to Top 100. All scores are player-reported and unverified.'}
          {reset
            ? ` ${zh ? '下次切换' : 'Next reset'}: ${new Date(reset).toLocaleString(zh ? 'zh-CN' : 'en-US', { timeZone: 'Asia/Shanghai' })}`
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
                {entry.score?.toLocaleString()}
              </span>
              <a
                href={`/api/legends/proof/${entry.id}`}
                target="_blank"
                rel="noreferrer"
                className="text-site-on-surface-variant min-h-11 content-center text-sm underline"
              >
                {zh ? '截图' : 'Screenshot'}
              </a>
            </li>
          ))}
          {ranked.length === 0 && (
            <li className={card}>
              {zh ? '当前榜期暂无成绩。' : 'No scores in this board yet.'}
            </li>
          )}
        </ol>
        <div className="mt-4 flex items-center gap-3">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="border-site-outline-variant min-h-11 border px-4 disabled:opacity-40"
          >
            {zh ? '上一页' : 'Previous'}
          </button>
          <span className="text-sm">
            {page} / {Math.max(1, Math.ceil(total / 10))}
          </span>
          <button
            disabled={page * 10 >= total}
            onClick={() => setPage(page + 1)}
            className="border-site-outline-variant min-h-11 border px-4 disabled:opacity-40"
          >
            {zh ? '下一页' : 'Next'}
          </button>
        </div>
      </section>
    </div>
  );
}
