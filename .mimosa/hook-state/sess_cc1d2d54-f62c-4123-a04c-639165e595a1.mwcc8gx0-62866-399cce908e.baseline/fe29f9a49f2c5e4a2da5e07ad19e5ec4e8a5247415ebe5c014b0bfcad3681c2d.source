import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DocsSidebarA11y } from '@/components/site/DocsSidebarA11y';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { RootProvider } from 'fumadocs-ui/provider';
import { ArrowLeft } from 'lucide-react';

import { i18n, source } from '@/core/docs/source';
import { envConfigs } from '@/config';
import { defaultLocale, localeNames, locales } from '@/config/locale';

import '@/config/style/docs.css';

// Derived from the site's active locales. A hardcoded list here used to offer
// 简体中文 in the docs switcher on English-only sites, and to omit every
// language a site had actually added.
const docsLocales = locales.map((locale) => ({
  locale,
  name: localeNames[locale] ?? locale.toUpperCase(),
}));

export default async function DocsRootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale?: string }>;
}) {
  const { locale } = await params;
  const lang = locale || defaultLocale;
  const isZh = lang === 'zh';

  const nav = {
    // Send the logo back to the site root for the reader's own locale. A
    // hardcoded '/' would drop a zh reader onto the English homepage.
    url: lang === defaultLocale ? '/' : `/${lang}`,
    mode: 'top' as const,
    transparentMode: 'top' as const,
    title: (
      <>
        <Image
          src={envConfigs.app_logo}
          // app_logo is a 400×80 wordmark (5:1) that already spells the site
          // name, so it stands in for the title on its own — a text label next
          // to it just repeats the same name and gets truncated to
          // "Phantom Blade Zero .." on narrow phones. The alt text carries the
          // accessible name instead.
          alt={isZh ? '影之刃零资料站' : envConfigs.app_name}
          // A square box would squeeze the 5:1 wordmark into a vertical gold
          // sliver, so the intrinsic ratio has to match.
          width={140}
          height={28}
          className="h-7 w-auto shrink-0"
        />
      </>
    ),
    // /docs is a dead end without an exit back into the site (fumadocs renders
    // no site nav, no header and no footer). On phones only the arrow shows —
    // the full label would eat the width the navbar title needs.
    children: (
      <Link
        href={lang === defaultLocale ? '/guides' : `/${lang}/guides`}
        aria-label={isZh ? '返回资料站' : 'Back to site'}
        // fumadocs renders nav.children in BOTH the navbar and the sidebar
        // header, so this link shipped twice on desktop. The attribute lets
        // docs.css drop the sidebar copy (the navbar one is visible at every
        // breakpoint and survives collapsing the sidebar).
        data-back-to-site=""
        className="text-fd-muted-foreground hover:text-fd-accent-foreground inline-flex min-h-6 min-w-6 items-center justify-center gap-1 rounded px-1 text-sm transition-colors"
      >
        <ArrowLeft className="size-4 shrink-0" aria-hidden />
        <span className="hidden sm:inline">
          {isZh ? '返回资料站' : 'Back to site'}
        </span>
      </Link>
    ),
  };

  return (
    <RootProvider
      // The site is a single dark theme. Without forcing it, next-themes
      // resolves the OS preference and writes class="light" on <html>, which
      // is what left /docs on a white page.
      theme={{ forcedTheme: 'dark' }}
      i18n={{
        locale: lang,
        locales: docsLocales,
        translations: isZh
          ? {
              search: '搜索',
              searchNoResult: '没有找到结果',
              toc: '本页目录',
              tocNoHeadings: '没有目录项',
              lastUpdate: '最后更新于',
              chooseLanguage: '选择语言',
              nextPage: '下一页',
              previousPage: '上一页',
              chooseTheme: '主题',
              editOnGithub: '在 GitHub 上编辑',
            }
          : undefined,
      }}
      // Fumadocs search needs a server route to query. This template ships no
      // API routes — every page is statically pre-rendered for Cloudflare
      // Workers — so the search UI would only ever return errors. To enable it,
      // add a search handler and point `search.options.api` at it.
      search={{ enabled: false }}
    >
      {/* data-docs-scope is the anchor for the token bridge in docs.css:
          it maps fumadocs' --color-fd-* onto the site's --site-* tokens. */}
      <div className="site-theme min-h-screen" data-docs-scope="">
        {/* Keyboard users need a way past the navbar into the article. */}
        <a
          href="#main-content"
          className="focus:text-site-on-surface fixed top-2 left-2 z-[100] inline-flex h-10 -translate-y-[200%] items-center gap-2 rounded px-4 text-sm font-medium shadow-lg transition-transform focus:translate-y-0"
          style={{ background: '#221a14' }}
        >
          {isZh ? '跳到主内容' : 'Skip to content'}
        </a>
        <DocsSidebarA11y />
        <DocsLayout
          i18n={i18n}
          links={[]}
          nav={nav}
          tree={source.pageTree[lang]}
          sidebar={{ tabs: [] }}
          tabMode="sidebar"
          // The site has no light mode, so the theme switcher is hidden.
          themeSwitch={{ enabled: false }}
          // Fumadocs' <main> is the page's only main landmark; give it the
          // site-wide id so the skip link above lands on it (and so it can
          // receive focus, which requires tabindex="-1").
          containerProps={{ id: 'main-content', tabIndex: -1 }}
        >
          {children}
        </DocsLayout>
      </div>
    </RootProvider>
  );
}
