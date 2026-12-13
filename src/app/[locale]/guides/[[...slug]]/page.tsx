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
        <p className="site-body-lg mb-10 max-w-[70ch] text-site-on-surface-variant">
          {zh
            ? `共 ${total} 篇资料，分为 ${categories.length} 个主题。选择主题查看。`
            : `${total} guide${total === 1 ? '' : 's'} across ${categories.length} categor${categories.length === 1 ? 'y' : 'ies'}. Pick a type to dive in.`}
        </p>
        {zh && <ZhHubSections />}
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
      </PageFrame>
    </PageRoot>
  );
}

/* ── Chinese hub sections: zh-only guide navigation on /zh/guides ────────── */

type HubLink = { href: string; title: string; note: string };
type HubQa = { q: string; a: string };

const ZH_HUB_BOSS_LINKS: HubLink[] = [
  {
    href: '/zh/guides/bosses/gold-masked-one',
    title: '金面人',
    note: '长柱试炼第一场：招架反制与噬气破防，普通攻击打不动时先看这篇。',
  },
  {
    href: '/zh/guides/bosses/hua-deathly-betrothed',
    title: '华·生死新娘',
    note: '哭溪谷可选首领：三种百合、白花追踪与红光抓取的应对方式。',
  },
  {
    href: '/zh/guides/bosses/three-faced-puppet',
    title: '异变三面傀儡',
    note: '早期可选首领：黑雾招式向侧闪避，练度不足可先推主线再回来。',
  },
  {
    href: '/zh/guides/bosses/hua-qianxiao',
    title: '华千笑（剑痴）',
    note: '绯红森林主线：打断喝酒引导，打不断就转生存活过强化态。',
  },
  {
    href: '/zh/guides/bosses/peng-meng',
    title: '彭孟（斧师长）',
    note: '格挡与招架考试：为什么纯闪避在这里行不通，红光才用闪避。',
  },
  {
    href: '/zh/guides/bosses/the-hunt',
    title: '猎手',
    note: '哭溪谷主线：开打前在钟点休整，镰刀砸地向侧闪、蓄风就后撤。',
  },
  {
    href: '/zh/guides/bosses/mu-xiaokui',
    title: 'Mu Xiaokui',
    note: '三阶段战斗：开战前收齐陆村五条缎带，才能解锁隐藏第三阶段。',
  },
  {
    href: '/zh/guides/bosses/mo-yuan',
    title: '魔渊',
    note: '盯武器闪光打乱他的节奏，看到原地旋转张开双臂就立刻后退。',
  },
  {
    href: '/zh/guides/bosses/meng-hua',
    title: '孟华',
    note: '最终主线首领：冰冻换手输出、AoE 先闪后打、蓄大招去捡暗碎片。',
  },
  {
    href: '/zh/guides/bosses/leng-tu',
    title: '冷图',
    note: '灵魂撕裂山四阶段车轮战：让友军分担仇恨，红圈踩爆再闪出。',
  },
  {
    href: '/zh/guides/bosses/zuo-shang-true-long',
    title: 'Zuo Shang 真龙形态',
    note: '真结局最终 BOSS：两阶段决战，前置清单见结局指南。',
  },
  {
    href: '/zh/guides/bosses/seven-star-sword-formation',
    title: '七星剑阵',
    note: '2025 年官方演示记录：历史演示资料，不代表正式版打法。',
  },
  {
    href: '/zh/guides/bosses/boss-order',
    title: '全 BOSS 顺序表',
    note: '61 场战斗按流程顺序与区域分列，并说明图鉴 74 条的口径差别。',
  },
  {
    href: '/zh/guides/combat/first-week-combat-guide',
    title: '首发战斗脱困指南',
    note: '红蓝提示、噬气与黑雾的共通机制，是各首领页的前置阅读。',
  },
];

const ZH_HUB_QUEST_LINKS: HubLink[] = [
  {
    href: '/zh/guides/guide/triple-threat-quest',
    title: '三重威胁任务攻略',
    note: '真结局必需任务：淑女裂隙钟点开局、记忆之花收集与傀儡再战。',
  },
  {
    href: '/zh/guides/bosses/three-faced-puppet',
    title: '三面傀儡攻略',
    note: '任务起点的首领会战：黑雾闪避与三头娃娃奖励说明。',
  },
  {
    href: '/zh/guides/guide/endings',
    title: '结局指南',
    note: '真结局完整前置清单：紫色传闻、五座长柱、面具与傀儡眼。',
  },
  {
    href: '/zh/guides/guide/trophies-and-achievements',
    title: '奖杯指南',
    note: '7 个可错过奖杯详解，以及绑定章节时限的支线提醒。',
  },
];

const ZH_HUB_BUILD_LINKS: HubLink[] = [
  {
    href: '/zh/guides/combat/best-weapons',
    title: '最佳武器梯队榜',
    note: '分前中后期的强度排名、毕业期 SS 级名单与来源分歧说明。',
  },
  {
    href: '/zh/guides/combat/best-builds',
    title: '最佳配装指南',
    note: '终局武器组合、影兵选择与按进攻、防御、辅助分类的饰品清单。',
  },
  {
    href: '/zh/guides/combat/weapons-and-shadow-armaments',
    title: '武器与影之兵器总览',
    note: '两把主武器加两件影之兵器的槽位背景，注明历史演示性质。',
  },
  {
    href: '/zh/guides/combat/first-week-combat-guide',
    title: '首发战斗脱困指南',
    note: '配装之前先补共通机制：红蓝提示、噬气管理与钟点补给。',
  },
];

const ZH_HUB_META_LINKS: HubLink[] = [
  {
    href: '/zh/guides/guide/how-long-is-phantom-blade-zero',
    title: '通关时长页',
    note: '主线、分幕与全收集的小时估计，每个数字附出处与核对日期。',
  },
  {
    href: '/zh/guides/guide/how-long-to-beat',
    title: '时长数据表',
    note: '最初的有来源时长汇总：HowLongToBeat、制作人估计与路线图。',
  },
  {
    href: '/zh/guides/guide/endings',
    title: '结局指南',
    note: '几个结局、真结局清单与「最后的钟」补救窗口的说明。',
  },
  {
    href: '/zh/guides/guide/trophies-and-achievements',
    title: '奖杯指南',
    note: 'PS5 36 奖杯与 Steam 66 成就全列，7 个可错过单列详解。',
  },
  {
    href: '/zh/guides/guide/new-game-plus',
    title: '二周目与 66 天模式',
    note: '解锁条件、继承内容，以及已确认与待官方公布事项的对照表。',
  },
];

const ZH_HUB_QA: HubQa[] = [
  {
    q: '被首领卡住了怎么办？',
    a: '先回首发战斗脱困指南核对红蓝提示与噬气循环，再查全 BOSS 顺序表确认这场战斗是否可选——多数首领不在必打路径上，先推主线、强化装备后回头再打是正当策略。',
  },
  {
    q: '更新后崩溃或启动变慢怎么办？',
    a: '先看 11 月 4 日补丁说明里官方给出的清理着色器缓存步骤，再按支持页的排查顺序核对驱动与安装文件；同类问题也会随版本更新汇总。',
  },
  {
    q: '站内资料和游戏内不一致时信哪个？',
    a: '以游戏内提示与 S-GAME 官方页面为准。站内子页都保留来源列表与最后核对日期，补丁带来的变化会在下一轮核对时更新，并在页内注明分歧。',
  },
];

const ZH_HUB_SUPPORT_LINKS: HubLink[] = [
  {
    href: '/zh/guides/news/patch-1-0302256',
    title: '11 月 4 日补丁说明',
    note: '更新后崩溃的官方清理步骤与启动提速内容。',
  },
  {
    href: '/zh/support',
    title: '支持与排查',
    note: '启动、崩溃、性能与账号类问题的排查顺序与自助步骤。',
  },
  {
    href: '/zh/contact',
    title: '联系我们',
    note: '内容纠错与反馈入口；修正会注明来源与核对日期。',
  },
];

function HubLinkList({ links }: { links: HubLink[] }) {
  return (
    <ul className="list-disc pl-6">
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className="underline">
            {link.title}
          </Link>
          {link.note}
        </li>
      ))}
    </ul>
  );
}

function HubQaList({ items }: { items: HubQa[] }) {
  return (
    <ul className="list-disc pl-6">
      {items.map((item) => (
        <li key={item.q}>
          <strong>{item.q}</strong>
          {item.a}
        </li>
      ))}
    </ul>
  );
}

function ZhHubSections() {
  return (
    <div className="space-y-12">
      <section>
        <h2 className="site-label-md mb-4 text-site-on-surface">本页怎么用</h2>
        <p className="site-body-lg mb-4 max-w-[70ch] text-site-on-surface-variant">
          这一页汇总 Phantom Blade Zero《影之刃零》站内全部中文攻略的入口。先对照你现在的处境——被首领卡住、想做任务支线、要挑武器配装，或需要规划时长、结局与奖杯——再从对应段落进入子页。每篇子页都注明整理来源与最后核对日期：官方发售信息以 S-GAME 页面为准，打法与流程类内容整理自署名公开攻略，非本站实机验证，与游戏内提示不一致时以游戏内为准。
        </p>
      </section>
      <section>
        <h2 className="site-label-md mb-4 text-site-on-surface">Boss 一览</h2>
        <p className="site-body-lg mb-4 max-w-[70ch] text-site-on-surface-variant">
          公开榜单口径下，《影之刃零》全流程共有 61 场 BOSS 战，其中多数可选；本站已发布深挖攻略的首领列在下面，完整顺序与区域划分见顺序表。各首领页都会反向链接共通战斗机制，你可以在具体遭遇与底层系统之间直接跳转，不必每次回到本页重找。
        </p>
        <HubLinkList links={ZH_HUB_BOSS_LINKS} />
      </section>
      <section>
        <h2 className="site-label-md mb-4 text-site-on-surface">任务与支线</h2>
        <p className="site-body-lg mb-4 max-w-[70ch] text-site-on-surface-variant">
          任务类内容从三重威胁任务开始：它围绕异变三面傀儡的记忆之花收集展开，被多篇公开攻略标记为真结局必需，也是最容易在推进主线时错过的一环。规划可错过支线时，按结局指南的前置清单逐区域核对，并在不可回头点之前完成；奖杯层面的时限提醒见奖杯指南。
        </p>
        <HubLinkList links={ZH_HUB_QUEST_LINKS} />
      </section>
      <section>
        <h2 className="site-label-md mb-4 text-site-on-surface">
          武器与 Build
        </h2>
        <p className="site-body-lg mb-4 max-w-[70ch] text-site-on-surface-variant">
          正式版的武器强度排名与配装推荐整理自 Game8、Mobalytics 与社区共识，来源之间在个别位置有分歧，子页会标出分歧而不是只给一个答案。装备槽位（两把主武器加两件影之兵器）的官方演示背景单独立页，并注明其历史资料性质。配装之前先把共通机制练稳，比照抄榜单更可靠。
        </p>
        <HubLinkList links={ZH_HUB_BUILD_LINKS} />
      </section>
      <section>
        <h2 className="site-label-md mb-4 text-site-on-surface">
          时长与结局速查
        </h2>
        <p className="site-body-lg mb-4 max-w-[70ch] text-site-on-surface-variant">
          主线约 20-25 小时、全收集约 30-40 小时以上——数字都来自 HowLongToBeat、制作人发售前估计与奖杯路线图等具名外部来源，请当作区间而不是承诺。真结局一周目即可达成，通关后到开启新循环之前保留自由探索窗口，可用来补收奖杯与漏掉的支线。
        </p>
        <HubLinkList links={ZH_HUB_META_LINKS} />
      </section>
      <section>
        <h2 className="site-label-md mb-4 text-site-on-surface">
          常见问题与支持
        </h2>
        <p className="site-body-lg mb-4 max-w-[70ch] text-site-on-surface-variant">
          下面是中文玩家最常问的几件事；安装、崩溃与账号类问题有独立的支持入口，内容纠错也可以直接反馈。
        </p>
        <HubQaList items={ZH_HUB_QA} />
        <HubLinkList links={ZH_HUB_SUPPORT_LINKS} />
      </section>
    </div>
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
          <p className="site-body-lg mb-10 max-w-[70ch] text-site-on-surface-variant">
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
            <h2 className="site-label-md mb-4 text-site-on-surface">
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
