import type { Metadata } from 'next';
import Script from 'next/script';
import { fontVars } from '@/components/site/active-fonts';
import { AdsterraTopBanner } from '@/components/site/AdsterraAdSlots';
import { HomeBlocks, HomeUseTracker } from '@/components/site/HomeBlocks';
import { NewsTicker } from '@/components/site/NewsTicker';
import { PatchStatus } from '@/components/site/PatchStatus';
import { SiteShell } from '@/components/site/SiteShell';
import { WikiShell } from '@/components/site/WikiShell';
import { WikiSidebar } from '@/components/site/WikiSidebar';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import {
  getEntities,
  getPublishedEntityKinds,
} from '@/config/entities-content';
import { gameConfig } from '@/config/game';
import { getAllGuides, getGuideCategories } from '@/config/guides-content';
import { getHomeBlocks } from '@/config/homepage';
import { defaultLocale, locales } from '@/config/locale';
import { hreflangAlternates, localizedUrl } from '@/shared/lib/seo';

// force-static: getGuideCategories() uses fs at call time. On Cloudflare Workers
// the filesystem is unavailable at runtime — pre-render at build time instead.
// Pair with staticAssetsIncrementalCache in open-next.config.ts.
export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// strat-2026-12-19-eb8be5c5: title/description experiment for the English
// homepage (/). Kept at the homepage entry — not in shared siteMetadata — so
// only / picks it up; every other route and locale keeps its own metadata.
const HOMEPAGE_SEO_EXPERIMENT = {
  title: 'Phantom Blade Zero: Release Date, Patch Notes, Guides & PC Specs',
  description:
    'Independent Phantom Blade Zero reference: current build 1.0304629 (Nov 28, 2026), 39 source-linked guides, boss strategies and PC requirements.',
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  // Homepage <title>/<description> come from the localized `common.metadata`
  // block (the SEO title), intentionally distinct from the brand/og:site_name.
  // Fall back to gameConfig so the hero never ships an empty <title>.
  const t = await getTranslations({ locale, namespace: 'common.metadata' });
  // strat-2026-12-19-eb8be5c5: the default-locale (English) homepage runs the
  // experiment copy above; other locales keep their localized metadata.
  const fallbackTitle = t.has('title') ? t('title') : gameConfig.siteName;
  const fallbackDescription = t.has('description')
    ? t('description')
    : gameConfig.tagline;
  const title =
    locale === defaultLocale ? HOMEPAGE_SEO_EXPERIMENT.title : fallbackTitle;
  const description =
    locale === defaultLocale
      ? HOMEPAGE_SEO_EXPERIMENT.description
      : fallbackDescription;

  const canonical = localizedUrl('/', locale);
  const languages = hreflangAlternates('/');

  return {
    title,
    description,
    alternates: { canonical, ...(languages ? { languages } : {}) },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: gameConfig.siteName,
      type: 'website',
      images: [envConfigs.app_preview_image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [envConfigs.app_preview_image],
    },
  };
}

// §02 "Latest updates" is a homepage teaser, not the full index: show the 5
// most recently updated guides and send everyone to /guides for the rest.
const HOMEPAGE_GUIDES_LIMIT = 5;

// Funnel instrumentation (strat-2026-12-02-fbf21bec): the homepage funnel's
// 'use' step read as "not recorded". Every homepage path ('/' for the default
// locale, '/<locale>' for the others) is injected into HOME_USE_FUNNEL_SCRIPT
// below, so its document-level listeners stay silent once the visitor
// client-navigates away from /.
const HOME_USE_PATHS_JSON = JSON.stringify([
  '/',
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}`),
]);

// Additive only: capture-phase listeners (never preventDefault/stopPropagation)
// turn tool interactions on / — clicks on links, buttons and inputs, plus form
// submits like the hero guide search — into one 'use' event per gesture in the
// existing Clarity pipeline (window.clarity, bootstrapped by ClarityScript).
// Context (action, locale, target, timestamp) rides along as Clarity custom
// tags; Clarity caps tag keys/values at 30 chars, so targets are truncated.
// Nothing rendered, laid out or behaved changes.
const HOME_USE_FUNNEL_SCRIPT = `(function () {
  if (window.__pbzHomeUseFunnel) return;
  window.__pbzHomeUseFunnel = true;
  var homePaths = ${HOME_USE_PATHS_JSON};
  var last = 0;
  function onHome() {
    return homePaths.indexOf(location.pathname) !== -1;
  }
  function clarity() {
    return typeof window.clarity === 'function' ? window.clarity : null;
  }
  function targetId(el) {
    var node = el;
    for (var hops = 0; node && hops < 8; hops++) {
      if (node.id) return String(node.id);
      if (node.getAttribute) {
        var marker =
          node.getAttribute('data-home-section') ||
          node.getAttribute('data-home-layout') ||
          node.getAttribute('href');
        if (marker) return String(marker);
      }
      node = node.parentElement;
    }
    return el.tagName ? el.tagName.toLowerCase() : 'unknown';
  }
  function record(action, el) {
    var now = Date.now();
    if (!onHome() || now - last < 250) return;
    var c = clarity();
    if (!c) return;
    last = now;
    var time = new Date(now).toISOString();
    try {
      c('set', 'use_action', action);
      c('set', 'use_target', targetId(el).slice(0, 30));
      c('set', 'use_locale', (document.documentElement.lang || 'unknown').slice(0, 30));
      c('set', 'use_time', time);
      c('event', 'use');
    } catch (e) {
      /* Clarity missing or rejected a tag: never break the page. */
    }
  }
  function interactable(el) {
    return el && el.closest
      ? el.closest('a,button,input,select,textarea,summary,[role="button"],[role="link"],[role="tab"]')
      : null;
  }
  document.addEventListener('click', function (e) {
    var el = interactable(e.target);
    if (!el) return;
    if (el.type === 'submit' && el.form) return;
    record('click', el);
  }, true);
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.nodeType !== 1) return;
    var field = form.querySelector
      ? form.querySelector('input[id],textarea[id],select[id]')
      : null;
    record('submit', form.id ? form : field || form);
  }, true);
})();`;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const allGuides = getAllGuides(locale);

  // The site-wide WebSite/Organization/VideoGame @graph is emitted globally in
  // the root layout (SiteJsonLd), so there's no per-page WebSite node here.

  // The homepage is NOT a fixed layout — it's the ordered HOME_BLOCKS list
  // (src/config/homepage.ts) rendered by <HomeBlocks>. Data-driven blocks
  // (latest-guides / category-grid / entity-index) get runtime data via `ctx`.
  const entityKinds = getPublishedEntityKinds().map((kind) => ({
    kind,
    entities: getEntities(kind.id),
  }));
  const ctx = {
    locale,
    totalGuides: allGuides.length,
    latestGuides: allGuides.slice(0, HOMEPAGE_GUIDES_LIMIT),
    guideCategories: getGuideCategories(locale),
    entityKinds,
  };
  const homeBlocks = getHomeBlocks(locale);
  const heroBlocks = homeBlocks.filter((block) => block.type === 'hero');
  const contentBlocks = homeBlocks.filter((block) => block.type !== 'hero');

  return (
    <div className={fontVars}>
      <SiteShell activeHref="/" locale={locale}>
        {/* Funnel step 1: a delegated listener fires a `use` event (Clarity
            custom event + window CustomEvent, tagged with the tool id) each
            time a homepage tool is actually used. */}
        <HomeUseTracker />
        <div className="mx-auto max-w-[1440px] px-6 pt-8 md:px-14 md:pt-12">
          <HomeBlocks blocks={heroBlocks} ctx={ctx} />
          <PatchStatus locale={locale} />
          <NewsTicker locale={locale} />
          <AdsterraTopBanner />
          <Link href="/guides" className="my-4 block text-sm">
            phantom blade zero guides
          </Link>
          <Link
            href="/legends"
            className="my-4 flex min-h-11 items-center justify-between gap-3 border border-site-outline-variant px-4 py-2 text-sm text-site-on-surface hover:border-site-primary"
          >
            <span>
              {locale === 'zh'
                ? '玩家留言墙与传奇榜：分享你的游玩故事或自报成绩'
                : 'Player wall and Legends: share your story or self-reported score'}
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        <WikiShell sidebar={<WikiSidebar locale={locale} />}>
          <HomeBlocks blocks={contentBlocks} ctx={ctx} />
        </WikiShell>
      </SiteShell>
      {/* Funnel 'use' step instrumentation — additive and invisible; see HOME_USE_FUNNEL_SCRIPT. */}
      <Script id="home-use-funnel" strategy="afterInteractive">
        {HOME_USE_FUNNEL_SCRIPT}
      </Script>
    </div>
  );
}
