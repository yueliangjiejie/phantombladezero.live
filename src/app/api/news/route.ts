import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type FeedItem = {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
};

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function field(block: string, name: string) {
  const match = block.match(
    new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i')
  );
  return match ? decodeXml(match[1]) : '';
}

function parseFeed(xml: string, fallbackSource: string): FeedItem[] {
  return [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(([, , block]) => {
      const linkTag = block.match(
        /<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i
      );
      const url = decodeXml(field(block, 'link') || linkTag?.[1] || '');
      const publishedAt =
        field(block, 'pubDate') ||
        field(block, 'published') ||
        field(block, 'updated');
      const date = new Date(publishedAt);
      return {
        title: field(block, 'title'),
        url,
        source: field(block, 'source') || fallbackSource,
        publishedAt: Number.isNaN(date.getTime()) ? '' : date.toISOString(),
      };
    })
    .filter((item) => item.title && item.url.startsWith('https://'));
}

export async function GET(request: Request) {
  const locale =
    new URL(request.url).searchParams.get('locale') === 'zh' ? 'zh' : 'en';
  const isChinese = locale === 'zh';
  const steamLanguage = isChinese ? 'schinese' : 'english';
  const region = isChinese ? 'CN' : 'US';
  const feeds = [
    {
      url: `https://store.steampowered.com/feeds/news/app/4115450/?l=${steamLanguage}&cc=${region}`,
      source: 'Steam',
    },
    {
      url: isChinese
        ? 'https://news.google.com/rss/search?q=%E5%BD%B1%E4%B9%8B%E5%88%83%E9%9B%B6&hl=zh-CN&gl=CN&ceid=CN:zh-Hans'
        : 'https://news.google.com/rss/search?q=%22Phantom+Blade+Zero%22&hl=en-US&gl=US&ceid=US:en',
      source: isChinese ? '中文媒体' : 'Games media',
    },
    ...(isChinese
      ? [
          {
            url: 'https://news.google.com/rss/search?q=%22Phantom+Blade+Zero%22&hl=en-US&gl=US&ceid=US:en',
            source: 'International media',
          },
        ]
      : []),
  ];

  const results = await Promise.allSettled(
    feeds.map(async (feed) => {
      const response = await fetch(feed.url, {
        headers: {
          'User-Agent': 'PBZ-Fan-Guide/1.0 (+https://phantombladezero.live)',
        },
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`Feed returned ${response.status}`);
      return parseFeed(await response.text(), feed.source);
    })
  );

  const items = results
    .flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .filter(
      (item, index, all) =>
        all.findIndex((candidate) => candidate.url === item.url) === index
    )
    .slice(0, 12);

  return NextResponse.json(
    { items, updatedAt: new Date().toISOString() },
    {
      headers: {
        'Cache-Control':
          'public, max-age=60, s-maxage=600, stale-while-revalidate=3600',
      },
    }
  );
}
