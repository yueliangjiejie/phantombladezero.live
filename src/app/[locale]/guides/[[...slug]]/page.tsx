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

import { Link } from '@/core/i18n/navigation';
import { gameConfig } from '@/config/game';
import {
  GUIDE_INTERNAL_LINKS,
  isGuideCategory,
} from '@/config/guides';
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
        <p className="site-body-lg text-site-on-surface-variant mb-10 max-w-[70ch]">
          {zh
            ? `共 ${total} 篇资料，分为 ${categories.length} 个主题。选择主题查看。`
            : `${total} guide${total === 1 ? '' : 's'} across ${categories.length} categor${categories.length === 1 ? 'y' : 'ies'}. Pick a type to dive in.`}
        </p>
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
        <p className="site-body text-site-on-surface-variant mt-8">
          {GUIDE_INTERNAL_LINKS.map((l, i) => (
            <span key={l.href}>
              {i > 0 ? ' · ' : ''}
              <Link href={l.href} className="text-site-primary underline">
                {l.label}
              </Link>
            </span>
          ))}
        </p>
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
        <p className="site-body text-site-on-surface-variant mt-8">
          {GUIDE_INTERNAL_LINKS.map((l, i) => (
            <span key={l.href}>
              {i > 0 ? ' · ' : ''}
              <Link href={l.href} className="text-site-primary underline">
                {l.label}
              </Link>
            </span>
          ))}
        </p>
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
