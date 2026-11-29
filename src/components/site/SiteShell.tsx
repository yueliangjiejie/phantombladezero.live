import type { ReactNode } from 'react';
import NextLink from 'next/link';

import { Link } from '@/core/i18n/navigation';
import { envConfigs, getPrimaryNavigation, siteProfile } from '@/config';
import { getPublishedEntityKinds } from '@/config/entities-content';
import { gameConfig, type FooterLinkGroup, type NavItem } from '@/config/game';
import { getGuideCategories } from '@/config/guides-content';
import { defaultLocale, locales } from '@/config/locale';
import { NEWS_COPY, NEWS_LOCALES } from '@/config/news-locales';
import { uiDataAttributes } from '@/config/ui';

import { AdsterraContainerBanner, AdsterraTopBanner } from './AdsterraAdSlots';
import { LocaleSwitcher } from './LocaleSwitcher';
import { MobileNav } from './MobileNav';
import { activeNavHref } from './navActive';
import { PatchBar } from './PatchBar';
import { SocialLinks } from './SocialLinks';

function BrandMark({
  width = 230,
  height = 54,
}: {
  width?: number;
  height?: number;
}) {
  return (
    <img
      src={envConfigs.app_logo}
      alt={gameConfig.siteName}
      width={width}
      height={height}
      className="block h-auto w-[160px] shrink-0 md:w-[230px]"
    />
  );
}

function SiteHeader({
  activeHref,
  navItems,
  locale,
}: {
  activeHref?: string;
  navItems: readonly NavItem[];
  locale: string;
}) {
  const localizedNavItems =
    locale === 'zh'
      ? navItems.map((item) => ({
          ...item,
          label:
            item.href === '/search'
              ? '搜索'
              : item.href === '/guides'
                ? '攻略'
                : item.href === '/guides/bosses/boss-order'
                  ? '全 BOSS 顺序表'
                  : item.href === '/legends'
                    ? '传奇'
                    : item.href === '/faq'
                      ? '常见问题'
                      : item.href === '/about'
                        ? '关于'
                        : item.label,
        }))
      : navItems;
  // Categories for the mobile drawer (the desktop sidebar's equivalent on phones,
  // so content pages also get category nav). MobileNav is a client component and
  // can't read the content index itself — we resolve it here on the server.
  const categories = getGuideCategories(locale).map((c) => ({
    label: c.title,
    href: `/guides/${c.slug}`,
    count: c.count,
  }));
  return (
    <header className="border-site-outline-variant bg-site-surface relative z-50 border-b">
      <nav
        className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 md:px-14"
        aria-label={locale === 'zh' ? '主导航' : 'Primary navigation'}
      >
        <Link
          href="/"
          className="text-site-on-surface flex items-center no-underline"
        >
          <BrandMark />
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {(() => {
            const activeNav = activeNavHref(activeHref, localizedNavItems);
            return localizedNavItems.map((item) => {
              const active = activeNav === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="site-label-md -my-1 inline-block py-1 transition-colors"
                  style={{
                    color: active
                      ? 'var(--site-primary)'
                      : 'var(--site-on-surface)',
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {item.label}
                </Link>
              );
            });
          })()}
        </div>
        {/* Language switcher — auto-shown when locales.length > 1 (no-op for en-only sites).
            Path-aware (next-intl): switching locale stays on the current page. */}
        {locales.length > 1 && <LocaleSwitcher />}
        <MobileNav
          activeHref={activeHref}
          navItems={localizedNavItems}
          categories={categories}
          locale={locale}
        />
      </nav>
    </header>
  );
}

function SiteFooter({
  entityKinds,
  locale,
}: {
  entityKinds: ReturnType<typeof getPublishedEntityKinds>;
  locale: string;
}) {
  // The "Guides" column is derived from content/guides/** so it always mirrors
  // the live category set (and renders on every page — site-wide internal links
  // to each category). Empty categories are already filtered out. Falls back to
  // a single hub link before any content exists.
  const categories = getGuideCategories(locale);
  const isChinese = locale === 'zh';
  // Six guide-language homepages. Kept in the footer (not the header) so the
  // homepage stays clean while every en/zh page still links to each locale hub.
  const languageLinks = [
    { href: '/', label: 'English', locale: 'en' },
    { href: '/zh', label: '简体中文', locale: 'zh' },
    ...NEWS_LOCALES.map((newsLocale) => ({
      href: `/${newsLocale}`,
      label: NEWS_COPY[newsLocale].language,
      locale: newsLocale,
    })),
  ];
  const guidesGroup: FooterLinkGroup = {
    heading: isChinese ? '攻略' : 'Guides',
    links: categories.length
      ? categories.map((c) => ({ label: c.title, href: `/guides/${c.slug}` }))
      : [{ label: isChinese ? '全部攻略' : 'All guides', href: '/guides' }],
  };
  const entityGroup: FooterLinkGroup | null = entityKinds.length
    ? {
        heading: isChinese ? '数据库' : 'Database',
        links: entityKinds.map((kind) => ({
          label: kind.label,
          href: kind.route,
        })),
      }
    : null;
  const footerGroups: FooterLinkGroup[] = [
    guidesGroup,
    ...(entityGroup ? [entityGroup] : []),
    ...(locale === 'zh'
      ? [
          {
            heading: '参考信息',
            links: [
              { label: '常见问题', href: '/faq' },
              { label: '系统需求', href: '/system-requirements' },
              { label: '官方客服', href: '/support' },
            ],
          },
          {
            heading: '本站',
            links: [
              { label: '关于', href: '/about' },
              { label: '联系', href: '/contact' },
              { label: '隐私政策', href: '/privacy-policy' },
              { label: '服务条款', href: '/terms-of-service' },
            ],
          },
        ]
      : gameConfig.footerExtras),
  ];

  return (
    <footer
      className="border-site-outline-variant text-site-on-surface-variant border-t"
      style={{ background: 'var(--site-surface-lowest)' }}
    >
      <div className="mx-auto max-w-[1440px] px-6 pt-12 pb-8 md:px-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <BrandMark width={184} height={43} />
            </div>
            <p
              className="text-site-outline mt-3.5 max-w-[360px]"
              style={{
                fontFamily: 'var(--font-site-body)',
                fontSize: 13,
                lineHeight: 1.55,
              }}
            >
              {isChinese
                ? `${locale === 'zh' ? '影之刃零' : gameConfig.gameFullName} 非官方玩家资料站，与 ${gameConfig.disclaimer.publisher} 没有隶属、背书或赞助关系。官方信息请以 pbz.s-game.com 为准。相关商标权利归属以官方页面声明为准。`
                : `Independent fan guide for ${gameConfig.gameFullName}. Not affiliated with ${gameConfig.disclaimer.publisher}. Official site: pbz.s-game.com. ${gameConfig.disclaimer.trademarkOwners}`}
            </p>
            <SocialLinks className="mt-5" />
          </div>
          {footerGroups.map((group) => (
            <div key={group.heading}>
              <p
                className="text-site-primary mb-3"
                style={{
                  fontFamily: 'var(--font-site-mono)',
                  fontSize: 11,
                  letterSpacing: '0.2em',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                }}
              >
                {group.heading}
              </p>
              <ul className="flex flex-col gap-2">
                {group.links.map((link) =>
                  link.comingSoon ? (
                    <li
                      key={link.label}
                      className="text-site-outline"
                      style={{
                        fontFamily: 'var(--font-site-body)',
                        fontSize: 13,
                      }}
                    >
                      {link.label}
                    </li>
                  ) : (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-site-on-surface hover:text-site-primary -my-1 inline-block py-1"
                        style={{
                          fontFamily: 'var(--font-site-body)',
                          fontSize: 13,
                        }}
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}
        </div>
        <div
          className="border-site-outline-variant text-site-outline mt-9 border-t pt-5"
          style={{
            fontFamily: 'var(--font-site-mono)',
            fontSize: 12,
            letterSpacing: '0.08em',
          }}
        >
          <nav
            aria-label={isChinese ? '资料语言' : 'Guide languages'}
            className="mb-3"
          >
            <p
              className="text-site-on-surface-variant"
              style={{
                fontFamily: 'var(--font-site-body)',
                fontSize: 13,
                letterSpacing: 'normal',
                lineHeight: 1.8,
              }}
            >
              <span className="text-site-primary mr-2">
                {isChinese ? '资料语言' : 'Guides in'}
              </span>
              {languageLinks.map((item, index) => (
                <span key={item.href}>
                  {index > 0 && <span aria-hidden="true"> · </span>}
                  <NextLink
                    href={item.href}
                    aria-current={item.locale === locale ? 'true' : undefined}
                    className="text-site-on-surface hover:text-site-primary -my-1 inline-block py-1"
                  >
                    {item.label}
                  </NextLink>
                </span>
              ))}
            </p>
          </nav>
          <div className="flex flex-wrap justify-between gap-3">
            <span>
              © {new Date().getFullYear()} · {gameConfig.domain.toUpperCase()}
            </span>
            {gameConfig.contactEmail && (
              <a
                href={`mailto:${gameConfig.contactEmail}`}
                className="hover:text-site-primary -my-1 inline-block py-1"
              >
                {gameConfig.contactEmail}
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({
  children,
  activeHref,
  locale = defaultLocale,
}: {
  children: ReactNode;
  activeHref?: string;
  locale?: string;
}) {
  const entityKinds = siteProfile.features.entities
    ? getPublishedEntityKinds()
    : [];
  const navItems: NavItem[] = [...getPrimaryNavigation()];

  if (!navItems.some((item) => item.href === '/search')) {
    navItems.push({ label: 'Search', href: '/search' });
  }

  if (!navItems.some((item) => item.href === '/legends')) {
    navItems.push({ label: 'Legends', href: '/legends' });
  }

  if (
    entityKinds.length > 0 &&
    !navItems.some((item) => item.href === '/database')
  ) {
    navItems.push({ label: 'Database', href: '/database' });
  }

  return (
    <div
      className="site-theme bg-site-surface min-h-screen"
      {...uiDataAttributes}
    >
      {/* First tab stop for keyboard users — jumps straight to the article. */}
      <a
        href="#main-content"
        className="focus:text-site-on-surface fixed top-2 left-2 z-[100] inline-flex h-10 -translate-y-[200%] items-center gap-2 rounded px-4 text-sm font-medium shadow-lg transition-transform focus:translate-y-0"
        style={{ background: '#221a14' }}
      >
        {locale === 'zh' ? '跳到主内容' : 'Skip to content'}
      </a>
      <SiteHeader activeHref={activeHref} navItems={navItems} locale={locale} />
      <PatchBar locale={locale} />
      {/* Third-party display ads (restored 2026-11-29 after AdSense account
       * rejection; see AdsterraAdSlots.tsx header note): 320x50 top banner
       * under the nav, banner container above the footer. Slot ads live in
       * the shell so every page renders them. */}
      <AdsterraTopBanner />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <AdsterraContainerBanner />
      <SiteFooter entityKinds={entityKinds} locale={locale} />
    </div>
  );
}

export function Section({
  children,
  className = '',
  alt = false,
}: {
  children: ReactNode;
  className?: string;
  /** When true, uses the slightly-lighter bg used for alternating sections. */
  alt?: boolean;
}) {
  return (
    <section
      className={
        'border-site-outline-variant border-b px-6 py-14 md:px-14 md:py-16 ' +
        (alt ? 'bg-site-surface-low ' : '') +
        className
      }
    >
      <div className="mx-auto max-w-[1440px]">{children}</div>
    </section>
  );
}

export function ArticleContainer({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-[820px] px-6 py-12 md:px-0 md:py-16">
      {children}
    </div>
  );
}

export function EarlyAccessNote({ children }: { children?: ReactNode }) {
  if (!gameConfig.statusBadge) return null;
  return (
    <div
      className="border-site-outline-strong bg-site-surface-container text-site-on-surface-variant flex items-center gap-3 border px-4 py-3"
      style={{
        fontFamily: 'var(--font-site-body)',
        fontSize: 13,
      }}
    >
      <span
        aria-hidden
        className="bg-site-primary inline-block"
        style={{ width: 6, height: 6 }}
      />
      <span
        className="text-site-primary"
        style={{
          fontFamily: 'var(--font-site-mono)',
          fontSize: 11,
          letterSpacing: '0.2em',
          fontWeight: 600,
        }}
      >
        {gameConfig.statusBadge.toUpperCase()}
      </span>
      <span>
        {children ?? `Official source pages reviewed on October 30, 2026.`}
      </span>
    </div>
  );
}
