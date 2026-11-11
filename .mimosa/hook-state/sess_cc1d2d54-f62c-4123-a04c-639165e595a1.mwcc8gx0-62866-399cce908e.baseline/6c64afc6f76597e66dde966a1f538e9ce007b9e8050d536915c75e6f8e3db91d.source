import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const CACHE_SECONDS = 300;
const MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

type FeedItem = {
  title: string;
  url: string;
  source: string;
  market?: string;
  publishedAt: string;
};

type RegionalFeed = {
  marketZh: string;
  marketEn: string;
  hl: string;
  gl: string;
  ceid: string;
  mkt: string;
  query: string;
};

const regions: RegionalFeed[] = [
  {
    marketZh: '中国大陆',
    marketEn: 'Mainland China',
    hl: 'zh-CN',
    gl: 'CN',
    ceid: 'CN:zh-Hans',
    mkt: 'zh-CN',
    query: '影之刃零',
  },
  {
    marketZh: '美国',
    marketEn: 'United States',
    hl: 'en-US',
    gl: 'US',
    ceid: 'US:en',
    mkt: 'en-US',
    query: '"Phantom Blade Zero"',
  },
  {
    marketZh: '英国',
    marketEn: 'United Kingdom',
    hl: 'en-GB',
    gl: 'GB',
    ceid: 'GB:en',
    mkt: 'en-GB',
    query: '"Phantom Blade Zero"',
  },
  {
    marketZh: '日本',
    marketEn: 'Japan',
    hl: 'ja-JP',
    gl: 'JP',
    ceid: 'JP:ja',
    mkt: 'ja-JP',
    query: '"Phantom Blade Zero"',
  },
  {
    marketZh: '韩国',
    marketEn: 'South Korea',
    hl: 'ko-KR',
    gl: 'KR',
    ceid: 'KR:ko',
    mkt: 'ko-KR',
    query: '"Phantom Blade Zero"',
  },
  {
    marketZh: '西班牙',
    marketEn: 'Spain',
    hl: 'es-ES',
    gl: 'ES',
    ceid: 'ES:es',
    mkt: 'es-ES',
    query: '"Phantom Blade Zero"',
  },
  {
    marketZh: '巴西',
    marketEn: 'Brazil',
    hl: 'pt-BR',
    gl: 'BR',
    ceid: 'BR:pt-419',
    mkt: 'pt-BR',
    query: '"Phantom Blade Zero"',
  },
  {
    marketZh: '德国',
    marketEn: 'Germany',
    hl: 'de-DE',
    gl: 'DE',
    ceid: 'DE:de',
    mkt: 'de-DE',
    query: '"Phantom Blade Zero"',
  },
  {
    marketZh: '法国',
    marketEn: 'France',
    hl: 'fr-FR',
    gl: 'FR',
    ceid: 'FR:fr',
    mkt: 'fr-FR',
    query: '"Phantom Blade Zero"',
  },
];

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code))
    )
    .replace(/&#x([\da-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(parseInt(code, 16))
    )
    .trim();
}

function field(block: string, name: string) {
  const tag = `(?:(?:[\\w.-]+):)?${name}`;
  const match = block.match(
    new RegExp(`<${tag}\\b(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}\\s*>`, 'i')
  );
  return match ? decodeXml(match[1]) : '';
}

function safeFeedUrl(raw: string) {
  try {
    const url = new URL(raw);
    if (url.hostname.endsWith('bing.com')) {
      const articleUrl = url.searchParams.get('url');
      if (articleUrl) {
        const article = new URL(articleUrl);
        if (article.protocol === 'https:') return article.href;
      }
      url.protocol = 'https:';
    }
    return url.protocol === 'https:' && !url.username && !url.password
      ? url.href
      : '';
  } catch {
    return '';
  }
}

function parseFeed(
  xml: string,
  fallbackSource: string,
  market?: string
): FeedItem[] {
  return [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(([, , block]) => {
      const linkTag = block.match(
        /<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i
      );
      const url = safeFeedUrl(field(block, 'link') || linkTag?.[1] || '');
      const publishedAt =
        field(block, 'pubDate') ||
        field(block, 'published') ||
        field(block, 'updated');
      const date = new Date(publishedAt);
      return {
        title: field(block, 'title'),
        url,
        source: field(block, 'source') || fallbackSource,
        market,
        publishedAt: Number.isNaN(date.getTime()) ? '' : date.toISOString(),
      };
    })
    .filter((item) => item.title && item.url);
}

async function fetchText(url: string) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'PBZ-Fan-Guide/1.0 (+https://phantombladezero.live)',
      Accept: 'application/rss+xml, application/xml, text/xml, text/html, */*',
    },
    next: { revalidate: CACHE_SECONDS },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`Source returned ${response.status}`);
  return response.text();
}

async function fetchOfficialNews(locale: string): Promise<FeedItem[]> {
  const officialLocale = locale === 'zh' ? 'zh-CN' : 'en-US';
  const origin = 'https://pbz.s-game.com';
  const [homeResult, dataResult] = await Promise.allSettled([
    fetchText(`${origin}/${officialLocale}/`),
    fetchText(`${origin}/jsc/news-data.js`),
  ]);
  if (homeResult.status !== 'fulfilled') return [];

  const publishedBySlug = new Map<string, string>();
  if (dataResult.status === 'fulfilled') {
    for (const match of dataResult.value.matchAll(
      /slug:\s*['"]([^'"]+)['"]([\s\S]{0,160})/g
    )) {
      const date = match[2].match(/published:\s*['"](\d{4}-\d{2}-\d{2})['"]/);
      if (date) publishedBySlug.set(match[1], date[1]);
    }
  }

  const items: FeedItem[] = [];
  const links =
    /<a\b[^>]*href=["']\/(?:zh-CN|en-US)\/news\/([^/"']+)\/?["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of homeResult.value.matchAll(links)) {
    const slug = match[1];
    const title = decodeXml(match[2]);
    const publishedAt = publishedBySlug.get(slug);
    if (!title || !publishedAt) continue;
    items.push({
      title,
      url: `${origin}/${officialLocale}/news/${slug}/`,
      source: locale === 'zh' ? 'S-GAME 官方' : 'Official · S-GAME',
      publishedAt: new Date(`${publishedAt}T00:00:00Z`).toISOString(),
    });
  }
  return items;
}

function createRegionalFeeds() {
  return regions.flatMap((region) => {
    const query = new URLSearchParams({
      q: region.query,
      hl: region.hl,
      gl: region.gl,
      ceid: region.ceid,
    });
    const googleFeed = {
      url: `https://news.google.com/rss/search?${query}`,
      source: 'Google News',
      market: region.marketZh,
    };
    if (!['CN', 'US', 'GB', 'JP', 'KR', 'BR'].includes(region.gl))
      return [googleFeed];
    const bingQuery = new URLSearchParams({
      q: region.query,
      format: 'RSS',
      mkt: region.mkt,
    });
    return [
      googleFeed,
      {
        url: `https://www.bing.com/news/search?${bingQuery}`,
        source: 'Bing News',
        market: region.marketZh,
      },
    ];
  });
}

function dedupeKey(item: FeedItem) {
  const suffixes = [
    ` - ${item.source}`,
    ` – ${item.source}`,
    ` — ${item.source}`,
  ];
  const suffix = suffixes.find((value) =>
    item.title.toLocaleLowerCase().endsWith(value.toLocaleLowerCase())
  );
  const title = suffix ? item.title.slice(0, -suffix.length) : item.title;
  return title
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

export async function GET(request: Request) {
  const locale =
    new URL(request.url).searchParams.get('locale') === 'zh' ? 'zh' : 'en';
  const isChinese = locale === 'zh';
  const steamLanguage = isChinese ? 'schinese' : 'english';
  const steamRegion = isChinese ? 'CN' : 'US';
  const feeds = createRegionalFeeds();
  const requests = [
    fetchOfficialNews(locale),
    fetchText(
      `https://store.steampowered.com/feeds/news/app/4115450/?l=${steamLanguage}&cc=${steamRegion}`
    ).then((xml) => parseFeed(xml, 'Steam')),
    ...feeds.map((feed) =>
      fetchText(feed.url).then((xml) =>
        parseFeed(
          xml,
          feed.source,
          isChinese
            ? feed.market
            : regions.find((entry) => entry.marketZh === feed.market)?.marketEn
        )
      )
    ),
  ];
  const results = await Promise.allSettled(requests);
  const now = Date.now();
  const cutoff = now - MAX_AGE_MS;
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const recent = results
    .flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
    .filter((item) => {
      const time = Date.parse(item.publishedAt);
      return (
        !Number.isNaN(time) &&
        time >= cutoff &&
        time <= now + 24 * 60 * 60 * 1000
      );
    })
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .filter((item) => {
      const titleKey = dedupeKey(item);
      if (seenUrls.has(item.url) || seenTitles.has(titleKey)) return false;
      seenUrls.add(item.url);
      seenTitles.add(titleKey);
      return true;
    });
  const selected = [
    recent.find((item) => item.source.includes('S-GAME')),
    recent.find((item) => item.source === 'Steam'),
  ].filter((item): item is FeedItem => Boolean(item));
  const marketCounts = new Map<string, number>();
  for (const item of recent) {
    if (item.source === 'Steam' || item.source.includes('S-GAME')) continue;
    if (selected.length >= 18) break;
    const market = item.market || item.source;
    const count = marketCounts.get(market) ?? 0;
    if (count >= 2) continue;
    marketCounts.set(market, count + 1);
    selected.push(item);
  }
  const items = selected.sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)
  );
  const countItems = (index: number) =>
    results[index].status === 'fulfilled' ? results[index].value.length : 0;
  const sourceCounts = {
    official: countItems(0),
    steam: countItems(1),
    google: feeds.reduce(
      (count, feed, index) =>
        count + (feed.source === 'Google News' ? countItems(index + 2) : 0),
      0
    ),
    bing: feeds.reduce(
      (count, feed, index) =>
        count + (feed.source === 'Bing News' ? countItems(index + 2) : 0),
      0
    ),
  };

  return NextResponse.json(
    { items, updatedAt: new Date(now).toISOString(), sourceCounts },
    {
      headers: {
        'Cache-Control':
          'public, max-age=60, s-maxage=300, stale-while-revalidate=900',
      },
    }
  );
}
