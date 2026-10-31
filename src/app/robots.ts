import { MetadataRoute } from 'next';

import { gameConfig } from '@/config/game';

export default function robots(): MetadataRoute.Robots {
  // Pin to the configured production origin rather than NEXT_PUBLIC_APP_URL, so
  // a preview deployment never publishes a robots.txt pointing at itself while
  // canonical, sitemap and hreflang all point at production.
  const site =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || gameConfig.origin;

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // UGC and legal pages carry page-level noindex; the query-string guard
      // prevents parameter variants from duplicating indexable content.
      //
      // Legal pages are deliberately NOT listed. They carry a page-level
      // `noindex`, and blocking them here would stop crawlers from reading it.
      disallow: ['/*?'],
    },
    sitemap: `${site}/sitemap.xml`,
  };
}
