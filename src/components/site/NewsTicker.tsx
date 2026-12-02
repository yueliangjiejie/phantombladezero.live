'use client';

import { useEffect, useState } from 'react';

type NewsItem = {
  title: string;
  url: string;
  source: string;
  market?: string;
  publishedAt: string;
};

export function NewsTicker({ locale }: { locale: string }) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [updatedAt, setUpdatedAt] = useState('');
  const chinese = locale === 'zh';

  useEffect(() => {
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const response = await fetch(
          `/api/news?locale=${chinese ? 'zh' : 'en'}`,
          {
            signal: controller.signal,
          }
        );
        if (!response.ok) throw new Error('News request failed');
        const data: { items?: NewsItem[]; updatedAt?: string } =
          await response.json();
        setItems(data.items ?? []);
        setUpdatedAt(data.updatedAt ?? '');
      } catch {
        // Keep the previous headlines visible if a background refresh fails.
      } finally {
        if (!controller.signal.aborted) setLoaded(true);
      }
    };

    void refresh();
    const timer = window.setInterval(() => void refresh(), 5 * 60 * 1000);
    const refreshOnReturn = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', refreshOnReturn);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshOnReturn);
      controller.abort();
    };
  }, [chinese]);

  const formatted = items.map((item) => ({
    ...item,
    date: item.publishedAt
      ? new Intl.DateTimeFormat(chinese ? 'zh-CN' : 'en', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }).format(new Date(item.publishedAt))
      : '',
  }));
  const updateTime = updatedAt
    ? new Intl.DateTimeFormat(chinese ? 'zh-CN' : 'en', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(updatedAt))
    : '';

  return (
    <section
      className="news-ticker border-site-outline-strong bg-site-surface-container mt-7 overflow-hidden border backdrop-blur-md"
      aria-label={chinese ? '全球最新游戏资讯' : 'Latest game news worldwide'}
    >
      <div className="flex min-h-14 items-center">
        <div className="border-site-outline-variant text-site-primary z-10 flex h-14 shrink-0 items-center gap-2 border-r px-4 font-mono text-[11px] font-bold tracking-[0.16em] uppercase backdrop-blur-md sm:px-5">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="bg-site-primary absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />
            <span className="bg-site-primary relative inline-flex h-2 w-2 rounded-full" />
          </span>
          {chinese ? '全球快讯' : 'WORLD NEWS'}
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
                  rel="noopener noreferrer"
                  className="news-ticker-item text-site-on-surface-variant hover:text-site-primary inline-flex min-h-14 shrink-0 items-center gap-3 px-5 text-sm transition-colors"
                  aria-hidden={index >= formatted.length}
                  tabIndex={index >= formatted.length ? -1 : undefined}
                >
                  <span className="text-site-outline text-[11px] uppercase">
                    {item.market
                      ? `${item.source} · ${item.market}`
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
        ) : loaded ? null : (
          <p className="text-site-on-surface-variant min-w-0 flex-1 px-5 text-sm">
            {loaded
              ? chinese
                ? '暂时没有检索到近期资讯，稍后会自动更新。'
                : 'No recent news found. The ticker will check again shortly.'
              : chinese
                ? '正在检索官方公告、Steam 与全球媒体资讯…'
                : 'Checking official announcements, Steam, and global media…'}
          </p>
        )}
        {updateTime && (
          /* Kept visible on phones: the ticker viewport is min-w-0, so it
             shrinks instead of pushing the layout sideways. Hiding it on
             mobile would drop a real timestamp. */
          <time
            className="site-data text-site-outline shrink-0 px-4"
            dateTime={updatedAt}
            title={chinese ? '资讯接口更新时间' : 'News feed update time'}
          >
            {chinese ? `更新 ${updateTime}` : `Updated ${updateTime}`}
          </time>
        )}
      </div>
      <p className="sr-only">
        {chinese
          ? '资讯源包括 S-GAME 官方新闻、Steam，以及中国大陆、美国、英国、日本、韩国、西班牙、巴西、德国和法国的 Google 新闻与 Bing 新闻检索。来源可能有更新延迟；点击条目查看原文。'
          : 'Sources include S-GAME official news, Steam, and Google News and Bing News searches across China, the United States, the United Kingdom, Japan, South Korea, Spain, Brazil, Germany, and France. Updates may be delayed; open an item to read its source.'}
      </p>
    </section>
  );
}
