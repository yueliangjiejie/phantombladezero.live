import bundleAnalyzer from '@next/bundle-analyzer';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import { createMDX } from 'fumadocs-mdx/next';
import createNextIntlPlugin from 'next-intl/plugin';

const withMDX = createMDX();

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const withNextIntl = createNextIntlPlugin({
  requestConfig: './src/core/i18n/request.ts',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel builds its own serverless output; everywhere else (Docker, and the
  // OpenNext Cloudflare adapter) wants a standalone server bundle.
  output: process.env.VERCEL ? undefined : 'standalone',
  reactStrictMode: false,
  pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
  images: {
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    qualities: [60, 70, 75],
    // Guide content routinely embeds art and screenshots hosted on wikis, CDNs
    // and storefronts, so the host list can't be enumerated ahead of time.
    remotePatterns: [{ protocol: 'https', hostname: '*' }],
  },
  async redirects() {
    // Add 301s here when you move or rename a URL, e.g.
    //   { source: '/old-path', destination: '/new-path', permanent: true }
    return [
      { source: '/troubleshooting', destination: '/support', permanent: true },
      {
        source: '/zh/troubleshooting',
        destination: '/zh/support',
        permanent: true,
      },
      {
        source: '/guides/bosses/example-boss',
        destination: '/guides/bosses/seven-star-sword-formation',
        permanent: true,
      },
      {
        source: '/zh/guides/bosses/example-boss',
        destination: '/zh/guides/bosses/seven-star-sword-formation',
        permanent: true,
      },
      {
        source: '/guides/tier-list',
        destination: '/guides/combat/weapons-and-shadow-armaments',
        permanent: true,
      },
      {
        source: '/guides/tier-list/:path*',
        destination: '/guides/combat/weapons-and-shadow-armaments',
        permanent: true,
      },
      {
        source: '/zh/guides/tier-list',
        destination: '/zh/guides/combat/weapons-and-shadow-armaments',
        permanent: true,
      },
      {
        source: '/zh/guides/tier-list/:path*',
        destination: '/zh/guides/combat/weapons-and-shadow-armaments',
        permanent: true,
      },
      {
        source: '/docs/example-doc',
        destination: '/docs/official-sources',
        permanent: true,
      },
      {
        source: '/zh/docs/example-doc',
        destination: '/zh/docs/official-sources',
        permanent: true,
      },
      {
        source: '/database',
        destination: '/guides/guide/game-overview',
        permanent: true,
      },
      {
        source: '/database/:path*',
        destination: '/guides/guide/game-overview',
        permanent: true,
      },
      {
        source: '/zh/database',
        destination: '/zh/guides/guide/game-overview',
        permanent: true,
      },
      {
        source: '/zh/database/:path*',
        destination: '/zh/guides/guide/game-overview',
        permanent: true,
      },
      // The /gacha mini-game is a static page outside the locale router, but
      // next-intl prefixes its nav link with /zh on the Chinese locale. Send
      // those visits to the real static page (302: locale-neutral, not SEO-fixed;
      // destination is the exact file since html_handling "none" — see below).
      {
        source: '/zh/gacha',
        destination: '/gacha/index.html',
        permanent: false,
      },
      {
        source: '/zh/gacha/:path*',
        destination: '/gacha/:path*',
        permanent: false,
      },
      // wrangler's html_handling: "none" (added for the Baidu .html verify file)
      // stopped Workers Assets from serving /gacha/ → index.html, so the
      // directory path fell through to the Worker and 404'd. Route both forms
      // to the exact file, which html_handling "none" serves as-is.
      { source: '/gacha', destination: '/gacha/index.html', permanent: false },
      { source: '/gacha/', destination: '/gacha/index.html', permanent: false },
      // Locales that are accepted by the template's SUPPORTED_LOCALES but have
      // NO published content — they render fallback 404s (some were indexed).
      // 301 them to the unprefixed English URL so visitors and crawlers land
      // on real content.
      // NOTE: de/es/pt/ru were REMOVED from this list on 2026-11-07 — main now
      // publishes four-language pages (middleware whitelists them; see
      // src/middleware.ts) and redirecting them here was masking real content.
      ...['id', 'ja', 'ko', 'fr'].flatMap((loc) => [
        { source: `/${loc}`, destination: '/', permanent: true },
        { source: `/${loc}/:path*`, destination: '/:path*', permanent: true },
      ]),
      // English is the default locale and lives WITHOUT a prefix (localePrefix
      // "as-needed"). Old hreflang/locale-switcher code emitted /en/... URLs
      // that Google crawled and keeps retrying via the middleware's 307; a
      // permanent 301 here consolidates those 38+ URLs into the canonical
      // unprefixed pages instead of leaving the "auto-redirect" bucket open.
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/:path*', destination: '/:path*', permanent: true },
    ];
  },
  experimental: {
    // mdxRs is the Rust MDX compiler. It breaks fumadocs-mdx on Vercel's build
    // image, so it stays off there and on everywhere else.
    ...(process.env.VERCEL ? {} : { mdxRs: true }),
    reactCompiler: true,
  },
};

export default withBundleAnalyzer(withNextIntl(withMDX(nextConfig)));

// Gives `next dev` access to Cloudflare bindings (env, ASSETS, IMAGES) so local
// development matches what the Worker sees. No-op outside dev.
initOpenNextCloudflareForDev();
