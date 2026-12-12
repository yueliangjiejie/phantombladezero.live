/**
 * Content-driven guides route. ONE catch-all renders three page types:
 *
 *   /guides                      → hub (all categories)
 *   /guides/<category>           → category listing
 *   /guides/<category>/<slug>... → article (compiled from .mdx on disk)
 *
 * Drop a file at content/guides/<category>/<slug>.mdx — no edits here needed.
 *
 * MDX is compiled at build time via next-mdx-remote/rsc (compileMDX).
 * All fs reads happen during generateStaticParams / generateMetadata / render,
 * which run at build time under force-static — safe on Cloudflare Workers.
 */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AdsterraTopBanner } from '@/components/site/AdsterraAdSlots';
import { ArticleFeedback } from '@/components/site/ArticleFeedback';
import { EntityLink } from '@/components/site/entities/EntityLink';
import { OnThisPage } from '@/components/site/OnThisPage';
import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { ShareActions } from '@/components/site/ShareActions';
import {
  ArticleHeader,
  FaqAccordion,
  GuideCard,
  RelatedGuides,
  SectionTitle,
} from '@/components/site/ui';
import { getMDXComponents } from '@/mdx-components';
import { compileMDX } from 'next-mdx-remote/rsc';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

import { gameConfig } from '@/config/game';
import { isGuideCategory } from '@/config/guides';
import {
  extractToc,
  getAllGuides,
  getGuideCategories,
  getGuidePage,
  getGuidesByCategory,
  getRelatedGuides,
  type GuideItem,
} from '@/config/guides-content';
import { locales } from '@/config/locale';
import { localizedUrl, serializeJsonLd } from '@/shared/lib/seo';

// No `revalidate`: it puts the route in ISR mode. Cloudflare Workers has no
// cache backend, so every request MISSes, falls back to a runtime render, and
// the fs reads below return nothing → 404 on every guide page. Pre-render only.
// See docs/PITFALLS.md → "Cloudflare Workers 部署" and open-next.config.ts.
export const dynamic = 'force-static';
export const dynamicParams = false;

const SITE = gameConfig.origin;

// rehypeSlug only: heading IDs are needed (fumadocs' Heading anchors + TOC),
// but do NOT add rehypeAutolinkHeadings — fumadocs' default h1-h6 components
// already render their own <a> anchor per heading, so the autolink plugin
// nests <a> inside <a>, which is invalid HTML and fails hydration (#418).
type MarkdownNode = {
  type: string;
  value?: string;
  children?: MarkdownNode[];
};

function remarkCjkStrong() {
  return (tree: MarkdownNode) => {
    const visit = (parent: MarkdownNode) => {
      if (!parent.children) return;
      parent.children = parent.children.flatMap((child) => {
        if (child.type !== 'text' || !child.value?.includes('**')) {
          visit(child);
          return [child];
        }

        const parts: MarkdownNode[] = [];
        const pattern = /\*\*([^*]+)\*\*/g;
        let cursor = 0;
        for (const match of child.value.matchAll(pattern)) {
          const index = match.index ?? 0;
          if (index > cursor) {
            parts.push({
              type: 'text',
              value: child.value.slice(cursor, index),
            });
          }
          parts.push({
            type: 'strong',
            children: [{ type: 'text', value: match[1] }],
          });
          cursor = index + match[0].length;
        }
        if (cursor === 0) return [child];
        if (cursor < child.value.length) {
          parts.push({ type: 'text', value: child.value.slice(cursor) });
        }
        return parts;
      });
    };

    visit(tree);
  };
}

const MDX_OPTIONS = {
  mdxOptions: {
    remarkPlugins: [remarkGfm, remarkCjkStrong],
    rehypePlugins: [rehypeSlug],
  },
} as const;

type Params = { locale: string; slug?: string[] };

export function generateStaticParams() {
  const out: { locale: string; slug: string[] }[] = [];
  for (const locale of locales) {
    out.push({ locale, slug: [] }); // hub: /guides
    for (const cat of getGuideCategories(locale))
      out.push({ locale, slug: [cat.slug] });
    for (const item of getAllGuides(locale))
      out.push({ locale, slug: item.slugs });
  }
  return out;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale, slug } = await params;
  const zh = locale === 'zh';

  if (!slug || slug.length === 0) {
    return buildPageMetadata({
      titleTopic: zh ? '攻略资料' : 'Guides',
      description: zh
        ? '按主题浏览《影之刃零》的官方信息与历史实机演示资料。'
        : `Official information and dated gameplay previews for ${gameConfig.gameFullName}, organized by topic.`,
      path: '/guides',
      locale,
    });
  }

  if (slug.length === 1 && isGuideCategory(slug[0])) {
    const cat = getGuideCategories(locale).find(
      (item) => item.slug === slug[0]
    )!;
    return buildPageMetadata({
      titleTopic: cat.overviewTitle ?? cat.title,
      description:
        cat.overviewDescription ??
        (zh
          ? `《影之刃零》${cat.title}资料。`
          : `All ${cat.title} guides for ${gameConfig.gameFullName}.`),
      path: `/guides/${cat.slug}`,
      locale,
    });
  }

  const page = getGuidePage(slug, locale);
  if (!page)
    return buildPageMetadata({
      titleTopic: zh ? '未找到页面' : 'Not found',
      description: '',
      path: '/guides',
      locale,
      noIndex: true,
    });
  return buildPageMetadata({
    titleAbsolute: page.data.title,
    description: page.data.description,
    path: page.url,
    locale,
  });
}

export default async function GuidesPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale, slug } = await params;

  if (!slug || slug.length === 0) return <Hub locale={locale} />;
  if (slug.length === 1 && isGuideCategory(slug[0]))
    return <CategoryListing locale={locale} category={slug[0]} />;
  return <ArticleDetail locale={locale} slug={slug} />;
}

type OverviewSection = {
  heading: string;
  body: string;
  /** [label, path] pairs; a path starting with "/" is site-absolute,
      otherwise it is a slug relative to /guides/. */
  links: [string, string][];
};

function overviewHref(locale: string, path: string): string {
  const prefix = locale === 'zh' ? '/zh' : '';
  return path.startsWith('/') ? `${prefix}${path}` : `${prefix}/guides/${path}`;
}

// Six editorial overview sections per the 2026-12-12 growth records:
// /guides/guide becomes a real overview (strat-2026-12-12-529373f3) and the
// /zh/guides hub gains six sections (strat-2026-12-12-d1f36da7). Sections
// render in array order; every link targets an already published page, so no
// competing page is created and the existing hub content stays untouched.
const GUIDE_CATEGORY_SECTIONS: Record<string, OverviewSection[]> = {
  en: [
    {
      heading: 'Start with the essentials',
      body: 'New to Phantom Blade Zero? Start from the checklist and the edition map:',
      links: [
        ['Complete guide index', 'guide/complete-guide'],
        ['Getting started', 'guide/getting-started'],
        ['Game overview and editions', 'guide/game-overview'],
        [
          'Controller and display options',
          'guide/controller-and-display-options',
        ],
      ],
    },
    {
      heading: 'Editions and buying',
      body: 'Compare versions before purchasing, or top up a Standard copy:',
      links: [
        ['Deluxe Edition Upgrade', 'guide/deluxe-edition-upgrade'],
        ['Game overview and editions', 'guide/game-overview'],
      ],
    },
    {
      heading: 'How long it takes',
      body: 'Hour estimates for a story run and a completionist run:',
      links: [
        ['How long is the game', 'guide/how-long-is-phantom-blade-zero'],
        ['How long to beat', 'guide/how-long-to-beat'],
      ],
    },
    {
      heading: 'Quests and endings',
      body: 'True-ending-required side quests and the full ending checklist:',
      links: [
        ['Triple Threat quest walkthrough', 'guide/triple-threat-quest'],
        ['Endings and true-ending checklist', 'guide/endings'],
      ],
    },
    {
      heading: 'Completion and post-game',
      body: 'Every trophy and achievement, plus what carries into New Game+:',
      links: [
        ['Trophies and achievements', 'guide/trophies-and-achievements'],
        ['New Game+ and 66 Days', 'guide/new-game-plus'],
      ],
    },
    {
      heading: 'Visual references',
      body: 'Key art, icons, tattoos and the digital artbook, with official sources:',
      links: [
        ['Key art guide', 'guide/key-art'],
        ['Icons and art assets', 'guide/icon-art-assets'],
        ['Artbook facts', 'guide/artbook'],
      ],
    },
  ],
  zh: [
    {
      heading: '新手入门与购买',
      body: '刚接触《影之刃零》？先看开局清单和版本对照：',
      links: [
        ['完整指南索引', 'guide/complete-guide'],
        ['新手入门', 'guide/getting-started'],
        ['游戏介绍与版本区别', 'guide/game-overview'],
        ['手柄和显示选项', 'guide/controller-and-display-options'],
      ],
    },
    {
      heading: '版本与购买',
      body: '买前比较版本内容，或给标准版补齐豪华内容：',
      links: [
        ['豪华版升级包', 'guide/deluxe-edition-upgrade'],
        ['游戏介绍与版本区别', 'guide/game-overview'],
      ],
    },
    {
      heading: '游戏时长',
      body: '主线与全收集的小时估计，按来源分列：',
      links: [
        ['通关要多久', 'guide/how-long-is-phantom-blade-zero'],
        ['时长汇总', 'guide/how-long-to-beat'],
      ],
    },
    {
      heading: '任务与结局',
      body: '真结局必做的支线与完整结局清单：',
      links: [
        ['三重威胁任务攻略', 'guide/triple-threat-quest'],
        ['结局与真结局清单', 'guide/endings'],
      ],
    },
    {
      heading: '收集与通关后',
      body: '全部奖杯成就，以及二周目继承什么：',
      links: [
        ['奖杯成就一览', 'guide/trophies-and-achievements'],
        ['二周目与 66 天模式', 'guide/new-game-plus'],
      ],
    },
    {
      heading: '视觉资料',
      body: '主视觉、图标、纹身参考与数字画集，附官方来源：',
      links: [
        ['主视觉指南', 'guide/key-art'],
        ['图标与美术素材', 'guide/icon-art-assets'],
        ['数字画集事实页', 'guide/artbook'],
      ],
    },
  ],
};

// /zh/guides hub only (strat-2026-12-12-d1f36da7); the English hub keeps its
// category grid and gains only the icon anchor line below.
const GUIDES_HUB_SECTIONS: Record<string, OverviewSection[]> = {
  zh: [
    {
      heading: '新手入门与购买',
      body: '先核对版本与 PC 配置，再按开局清单进入游戏：',
      links: [
        ['新手入门', 'guide/getting-started'],
        ['游戏介绍与版本区别', 'guide/game-overview'],
        ['豪华版升级包', 'guide/deluxe-edition-upgrade'],
        ['PC 配置需求', '/system-requirements'],
      ],
    },
    {
      heading: '战斗与配装',
      body: '从红蓝招式基础到武器、影兵与饰品的完整配装：',
      links: [
        ['首发战斗脱困指南', 'combat/first-week-combat-guide'],
        ['最佳武器梯队', 'combat/best-weapons'],
        ['配装指南', 'combat/best-builds'],
        ['武器与影之兵器', 'combat/weapons-and-shadow-armaments'],
      ],
    },
    {
      heading: '首领与顺序表',
      body: '按区域排列的全 BOSS 顺序，再进入具体首领攻略：',
      links: [
        ['首领攻略索引', 'bosses'],
        ['全 BOSS 顺序表', 'bosses/boss-order'],
      ],
    },
    {
      heading: '任务与真结局',
      body: '真结局必做的任务链与结局前置清单：',
      links: [
        ['三重威胁任务攻略', 'guide/triple-threat-quest'],
        ['结局指南', 'guide/endings'],
        ['左殇真龙形态', 'bosses/zuo-shang-true-long'],
      ],
    },
    {
      heading: '奖杯、时长与二周目',
      body: '白金路线、小时估计与通关后内容：',
      links: [
        ['奖杯成就一览', 'guide/trophies-and-achievements'],
        ['通关要多久', 'guide/how-long-is-phantom-blade-zero'],
        ['二周目与 66 天模式', 'guide/new-game-plus'],
      ],
    },
    {
      heading: '官方美术与视觉资料',
      body: '主视觉、图标与数字画集的正当来源，附纹身参考：',
      links: [
        ['主视觉指南', 'guide/key-art'],
        ['图标与美术素材', 'guide/icon-art-assets'],
        ['数字画集事实页', 'guide/artbook'],
      ],
    },
  ],
};

function OverviewSections({
  locale,
  sections,
}: {
  locale: string;
  sections: Record<string, OverviewSection[]>;
}) {
  const list = sections[locale] ?? [];
  if (list.length === 0) return null;
  return (
    <div className="mt-12 grid gap-8 md:grid-cols-2">
      {list.map((section) => (
        <section key={section.heading}>
          <h2 className="site-label-md text-site-on-surface mb-2">
            {section.heading}
          </h2>
          <p className="text-site-on-surface-variant text-sm leading-relaxed">
            {section.body}
            {section.links.map(([label, path]) => (
              <span key={path}>
                {' '}
                <Link
                  href={overviewHref(locale, path)}
                  className="underline underline-offset-2"
                >
                  {label}
                </Link>
              </span>
            ))}
          </p>
        </section>
      ))}
    </div>
  );
}

/* ── Hub: /guides ────────────────────────────────────────────────────────── */

function Hub({ locale }: { locale: string }) {
  const zh = locale === 'zh';
  const categories = getGuideCategories(locale);
  const total = categories.reduce((n, c) => n + c.count, 0);

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: zh
      ? `${zh ? '影之刃零' : gameConfig.gameFullName} 攻略资料`
      : `${gameConfig.gameFullName} guides`,
    itemListElement: categories.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: localizedUrl(`/guides/${c.slug}`, locale),
      name: c.title,
    })),
  };

  return (
    <PageRoot>
      <JsonLd data={itemList} />
      <PageFrame
        activeHref="/guides"
        locale={locale}
        mode="wide"
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          { label: zh ? '攻略资料' : 'Guides', href: '/guides' },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={zh ? '攻略资料' : 'Guides'}
          title={
            zh
              ? `${zh ? '影之刃零' : gameConfig.gameFullName} 攻略资料`
              : `${gameConfig.gameFullName} guides`
          }
        />
        <p className="site-body-lg text-site-on-surface-variant mb-10 max-w-[70ch]">
          {zh
            ? `共 ${total} 篇资料，分为 ${categories.length} 个主题。选择主题查看。`
            : `${total} guide${total === 1 ? '' : 's'} across ${categories.length} categor${categories.length === 1 ? 'y' : 'ies'}. Pick a type to dive in.`}
        </p>
        {!zh && (
          <p className="text-site-on-surface-variant mb-10 max-w-[70ch] text-sm">
            Searching for the{' '}
            <Link href="/guides/guide/icon-art-assets">
              phantom blade zero icon
            </Link>
            , key art, or tattoo reference? The visual reference pages collect
            the legitimate official sources.
          </p>
        )}
        {categories.length === 0 ? (
          <p className="text-site-on-surface-variant">
            {zh ? '暂无已发布资料。' : 'No guides published yet.'}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <GuideCard
                key={c.slug}
                title={c.title}
                description={
                  c.overviewDescription ??
                  `${c.count} guide${c.count === 1 ? '' : 's'}.`
                }
                href={`/guides/${c.slug}`}
                cta={
                  zh
                    ? `查看 ${c.count} 篇`
                    : `${c.count} guide${c.count === 1 ? '' : 's'}`
                }
              />
            ))}
          </div>
        )}
        {zh && (
          <OverviewSections locale={locale} sections={GUIDES_HUB_SECTIONS} />
        )}
      </PageFrame>
    </PageRoot>
  );
}

/* ── Category listing: /guides/<category> ────────────────────────────────── */

function CategoryListing({
  locale,
  category,
}: {
  locale: string;
  category: string;
}) {
  const zh = locale === 'zh';
  const cat = getGuideCategories(locale).find(
    (item) => item.slug === category
  )!;
  const items = getGuidesByCategory(category, locale);

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${cat.title} — ${gameConfig.gameFullName}`,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: localizedUrl(it.href, locale),
      name: it.title,
    })),
  };

  return (
    <PageRoot>
      <JsonLd data={itemList} />
      <PageFrame
        activeHref={`/guides/${cat.slug}`}
        locale={locale}
        mode="wide"
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          { label: zh ? '攻略资料' : 'Guides', href: '/guides' },
          { label: cat.title, href: `/guides/${cat.slug}` },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={zh ? '攻略资料' : 'Guides'}
          title={cat.overviewTitle ?? cat.title}
        />
        {cat.overviewDescription && (
          <p className="site-body-lg text-site-on-surface-variant mb-10 max-w-[70ch]">
            {cat.overviewDescription}
          </p>
        )}
        {items.length === 0 ? (
          <p className="text-site-on-surface-variant">
            {zh ? '此分类暂时没有资料。' : 'No guides in this category yet.'}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => (
              <GuideCard
                key={it.slug}
                title={it.title}
                description={it.description}
                href={it.href}
                cta={zh ? '阅读' : 'Read'}
                tag={it.badge}
              />
            ))}
          </div>
        )}
        {category === 'guide' && (
          <OverviewSections
            locale={locale}
            sections={GUIDE_CATEGORY_SECTIONS}
          />
        )}
      </PageFrame>
    </PageRoot>
  );
}

/* ── Article detail: /guides/<category>/<slug> ───────────────────────────── */

async function ArticleDetail({
  locale,
  slug,
}: {
  locale: string;
  slug: string[];
}) {
  const page = getGuidePage(slug, locale);
  if (!page) notFound();

  const category = slug[0];
  const zh = locale === 'zh';
  const cat = getGuideCategories(locale).find((item) => item.slug === category);
  const catTitle = cat?.title ?? category;
  const data = page.data;
  const lastUpdated = data.lastModified ?? data.date;

  const item: GuideItem = {
    slugs: slug,
    slug: slug.join('/'),
    href: page.url,
    category,
    title: data.title,
    description: data.description,
    date: data.date,
    lastModified: data.lastModified,
    badge: data.badge,
  };
  const related = getRelatedGuides(item, locale, 3, data.relatedGuides);
  // Frontmatter `faq: [{ q, a }]` → visible accordion + FAQPage JSON-LD.
  const faq = Array.isArray(data.faq)
    ? (data.faq as { q?: unknown; a?: unknown }[]).filter(
        (it): it is { q: string; a: string } =>
          typeof it?.q === 'string' && typeof it?.a === 'string'
      )
    : [];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': category === 'news' ? 'NewsArticle' : 'Article',
    headline: data.title,
    description: data.description,
    datePublished: data.date,
    dateModified: lastUpdated,
    mainEntityOfPage: localizedUrl(page.url, locale),
    inLanguage: zh ? 'zh-CN' : 'en',
    ...(data.image
      ? {
          image: data.image.startsWith('http')
            ? data.image
            : `${SITE}${data.image}`,
        }
      : {}),
    author: { '@type': 'Organization', name: gameConfig.siteName },
    publisher: { '@id': `${SITE}/#org` },
    isPartOf: { '@id': `${SITE}/#website` },
    about: { '@id': `${SITE}/#game` },
  };

  const toc = extractToc(page.content).filter((t) => t.depth <= 3);

  const { content: MDXContent } = await compileMDX({
    source: page.content,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    options: MDX_OPTIONS as any,
    components: getMDXComponents({ EntityLink }),
  });

  return (
    <PageRoot>
      <JsonLd data={articleJsonLd} />
      <PageFrame
        activeHref={`/guides/${category}`}
        locale={locale}
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          { label: catTitle, href: `/guides/${category}` },
          { label: data.title, href: page.url },
        ]}
      >
        <ArticleHeader
          h1={data.title}
          lastUpdated={lastUpdated}
          locale={locale}
        />
        <ShareActions
          url={localizedUrl(page.url, locale)}
          title={data.title}
          locale={locale}
        />
        {toc.length > 0 && <OnThisPage items={toc} locale={locale} />}
        <AdsterraTopBanner />
        <div className="prose prose-lg mt-8">{MDXContent}</div>
        {faq.length > 0 && (
          <section className="mt-12">
            <h2 className="site-label-md text-site-on-surface mb-4">
              {zh ? '常见问题' : 'Frequently asked questions'}
            </h2>
            <FaqAccordion items={faq} />
          </section>
        )}
        <ArticleFeedback articleSlug={item.slug} locale={locale} />
        {related.length > 0 && (
          <RelatedGuides
            locale={locale}
            items={related.map((r) => ({
              title: r.title,
              href: r.href,
              description: r.description,
            }))}
          />
        )}
      </PageFrame>
    </PageRoot>
  );
}

function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
