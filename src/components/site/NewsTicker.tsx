'use client';

import { useEffect, useState } from 'react';

type NewsItem = {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
};

export function NewsTicker({ locale }: { locale: string }) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const chinese = locale === 'zh';

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/news?locale=${chinese ? 'zh' : 'en'}`, {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { items?: NewsItem[] }) => setItems(data.items ?? []))
      .catch(() => {});
    return () => controller.abort();
  }, [chinese]);

  const formatted = items.map((item) => ({
    ...item,
    date: item.publishedAt
      ? new Intl.DateTimeFormat(chinese ? 'zh-CN' : 'en', {
          month: 'short',
          day: 'numeric',
        }).format(new Date(item.publishedAt))
      : '',
  }));

  return (
    <section
      className="news-ticker border-site-outline-strong bg-site-surface-container mt-7 overflow-hidden border backdrop-blur-md"
      aria-label={chinese ? '最新游戏资讯' : 'Latest game news'}
    >
      <div className="flex min-h-14 items-center">
        <div className="border-site-outline-variant text-site-primary z-10 flex h-14 shrink-0 items-center gap-2 border-r px-4 font-mono text-[10px] font-bold tracking-[0.16em] uppercase backdrop-blur-md sm:px-5">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="bg-site-primary absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />
            <span className="bg-site-primary relative inline-flex h-2 w-2 rounded-full" />
          </span>
          {chinese ? '快讯' : 'LIVE'}
        </div>
        {formatted.length > 0 ? (
          <div
            className="news-ticker-viewport min-w-0 flex-1"
            aria-live="polite"
          >
            <div className="news-ticker-track">
              {[...formatted, ...formatted].map((item, index) => (
                <a
                  key={`${item.url}-${index}`}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="news-ticker-item text-site-on-surface-variant hover:text-site-primary inline-flex min-h-14 shrink-0 items-center gap-3 px-5 text-sm transition-colors"
                  aria-hidden={index >= formatted.length}
                  tabIndex={index >= formatted.length ? -1 : undefined}
                >
                  <span className="text-site-outline text-[10px] uppercase">
                    {chinese && item.source === 'International media'
                      ? '国际媒体'
                      : item.source}
                  </span>
                  <span className="max-w-[62vw] truncate sm:max-w-[34rem]">
                    {item.title}
                  </span>
                  {item.date && (
                    <time
                      className="text-site-outline text-xs"
                      dateTime={item.publishedAt}
                    >
                      {item.date}
                    </time>
                  )}
                  <span aria-hidden="true" className="text-site-primary/60">
                    ✦
                  </span>
                </a>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-site-on-surface-variant px-5 text-sm">
            {loaded
              ? chinese
                ? '暂时没有可用快讯。'
                : 'No recent updates are available right now.'
              : chinese
                ? '正在获取 Steam 与游戏媒体的最新资讯…'
                : 'Loading the latest Steam and games media updates…'}
          </p>
        )}
      </div>
      <p className="sr-only">
        {chinese
          ? '资讯由 Steam 与 Google 新闻检索提供，点击条目查看原文。'
          : 'Updates are collected from Steam and Google News search. Open an item to read the source.'}
      </p>
    </section>
  );
}
