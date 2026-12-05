import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { envConfigs } from '@/config';
import { gameConfig } from '@/config/game';
import { defaultLocale, locales } from '@/config/locale';
import {
  isPublishedInternationalPath,
  NEWS_COPY,
  NEWS_LOCALES,
  newsLocalePath,
} from '@/config/news-locales';

/**
 * The single share-card image every page points at.
 *
 * Exported because the localized metadata builders used to declare their own
 * `openGraph` WITHOUT `images`. Next merges a child `openGraph` over the root
 * layout's, so og:image silently vanished on every de/es/pt/ru page — Ahrefs
 * reported "Open Graph tags incomplete" on 93 URLs, and sharing one of those
 * pages to Discord or X produced a bare link with no card. Keep one source.
 */
export const SHARE_IMAGE = [envConfigs.app_preview_image];

/**
 * Serialize a value for an inline `<script type="application/ld+json">`.
 *
 * `JSON.stringify` alone leaves `<` untouched, so a string containing
 * `</script>` closes the tag early and whatever follows is parsed as markup
 * and run. Escaping `<` as `\u003C` neutralises `</script>`, `<!--` and
 * `<script` at once; inside a JSON string `\u003C` is still a `<`, so the
 * parsed structured data is byte-for-byte what was passed in.
 *
 * Today the values come from MDX frontmatter and config, none of it
 * user-supplied, so this is defence in depth rather than a live hole — but
 * every JSON-LD block on the site goes through here so a future field that
 * does carry user text is covered from day one.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003C');
}

/** Route root is '', everything else keeps a single leading slash. */
function normalizePath(path: string): string {
  if (!path || path === '/') return '';
  return path.startsWith('/') ? path.replace(/\/+$/, '') : `/${path}`;
}

/**
 * Absolute URL for `path` under `locale`.
 *
 * Routing uses `localePrefix: 'as-needed'`, so the default locale is served
 * without a prefix and every other locale carries one. This function is the
 * only place that convention is encoded — canonical URLs, hreflang alternates
 * and og:url all derive from it, so they cannot drift apart.
 */
export function localizedUrl(path: string, locale: string): string {
  const prefix = locale === defaultLocale ? '' : `/${locale}`;
  return `${gameConfig.origin}${prefix}${normalizePath(path)}`;
}

/**
 * hreflang set for `path`: one entry per published locale, plus `x-default`
 * aimed at the default locale. Without these, a translated page competes with
 * its original in the index instead of clustering with it.
 *
 * Returns undefined on single-locale sites, where the map would only ever point
 * at the page itself and adds nothing a crawler can act on.
 */
export function hreflangAlternates(
  path: string
): Record<string, string> | undefined {
  if (locales.length < 2) return undefined;

  const alternates: Record<string, string> = {
    'x-default': localizedUrl(path, defaultLocale),
  };
  for (const locale of locales) {
    alternates[locale] = localizedUrl(path, locale);
  }
  if (isPublishedInternationalPath(path)) {
    for (const locale of NEWS_LOCALES) {
      alternates[NEWS_COPY[locale].langTag] =
        `${gameConfig.origin}${newsLocalePath(locale, path)}`;
    }
  }
  return alternates;
}

/**
 * Defaults for the whole `[locale]` segment, applied by its layout.
 *
 * Pages that build their own metadata (via `buildPageMetadata`) override title,
 * description and canonical; what survives from here is the site-wide keyword
 * list and the card shape, so every route advertises a consistent preview even
 * if someone adds a page and forgets its metadata.
 *
 * Title and description read the localized `common.metadata` block — the SEO
 * copy, which is deliberately not the brand string used for og:site_name.
 */
export async function siteMetadata(locale: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'common.metadata' });

  const title = t.has('title') ? t('title') : gameConfig.siteName;
  const description = t.has('description')
    ? t('description')
    : gameConfig.tagline;
  const keywords = t.has('keywords') ? t('keywords') : undefined;

  const canonical = localizedUrl('/', locale);
  const languages = hreflangAlternates('/');

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical,
      ...(languages ? { languages } : {}),
    },
    openGraph: {
      type: 'website',
      locale,
      url: canonical,
      title,
      description,
      siteName: gameConfig.siteName,
      images: [envConfigs.app_preview_image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [envConfigs.app_preview_image],
    },
    robots: { index: true, follow: true },
  };
}
