'use client';

import NextLink from 'next/link';
import { useLocale } from 'next-intl';

import { Link, usePathname } from '@/core/i18n/navigation';
import { defaultLocale, localeNames, locales } from '@/config/locale';
import {
  isPublishedInternationalPath,
  NEWS_COPY,
  NEWS_LOCALES,
  newsLocalePath,
} from '@/config/news-locales';

/**
 * Desktop language switcher. Uses next-intl's locale-aware navigation so that
 * switching language stays on the CURRENT page (e.g. /guides/codes → /es/guides/codes)
 * instead of jumping back to the locale homepage. `usePathname` here returns the
 * locale-agnostic path; the `locale` prop on <Link> rewrites the prefix.
 */
export function LocaleSwitcher() {
  const pathname = usePathname();
  const locale = useLocale();
  return (
    <div className="relative hidden md:block">
      <details className="group">
        <summary
          className="text-site-on-surface-variant hover:text-site-primary flex min-h-6 cursor-pointer list-none items-center gap-1 rounded px-2 py-1 transition-colors [&::-webkit-details-marker]:hidden"
          style={{
            fontFamily: 'var(--font-site-mono)',
            fontSize: 11,
            letterSpacing: '0.12em',
            fontWeight: 600,
          }}
        >
          <span>🌐</span>
          <span>{locale === 'zh' ? '语言' : 'Language'}</span>
        </summary>
        <div className="border-site-outline bg-site-surface absolute top-full right-0 z-50 mt-1 min-w-[168px] border py-1 shadow-lg">
          {locales
            .filter(
              (lang) =>
                pathname !== '/support/ps5-crashing' || lang === defaultLocale
            )
            .map((l) =>
              // The default locale is unprefixed (`as-needed`), so an explicit
              // `locale="en"` must NOT be handed to next-intl's Link: it renders
              // `/en/guides/...`, which the middleware then 307s to `/guides/...`.
              // Every page emitted one such link, so crawlers discovered an /en/
              // twin of the whole site: Ahrefs reported 136 redirects and Google
              // got a redirecting internal link on every URL. Plain next/link keeps
              // it one hop.
              l === defaultLocale ? (
                <NextLink
                  key={l}
                  href={pathname}
                  className="text-site-on-surface-variant hover:bg-site-surface-container hover:text-site-primary block px-4 py-2 whitespace-nowrap transition-colors"
                  style={{ fontFamily: 'var(--font-site-body)', fontSize: 13 }}
                >
                  {localeNames[l] ?? l.toUpperCase()}
                </NextLink>
              ) : (
                <Link
                  key={l}
                  href={pathname}
                  locale={l}
                  className="text-site-on-surface-variant hover:bg-site-surface-container hover:text-site-primary block px-4 py-2 whitespace-nowrap transition-colors"
                  style={{ fontFamily: 'var(--font-site-body)', fontSize: 13 }}
                >
                  {localeNames[l] ?? l.toUpperCase()}
                </Link>
              )
            )}
          {isPublishedInternationalPath(pathname) &&
            NEWS_LOCALES.map((newsLocale) => (
              <a
                key={newsLocale}
                href={newsLocalePath(newsLocale, pathname)}
                className="text-site-on-surface-variant hover:bg-site-surface-container hover:text-site-primary block px-4 py-2 whitespace-nowrap transition-colors"
                style={{ fontFamily: 'var(--font-site-body)', fontSize: 13 }}
              >
                {NEWS_COPY[newsLocale].language}
              </a>
            ))}
        </div>
      </details>
    </div>
  );
}
