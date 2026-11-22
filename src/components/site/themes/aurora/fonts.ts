/**
 * Font loading for the AURORA theme (next/font, self-hosted, no CLS).
 *
 * - display → Sora          (geometric, confident headings)
 * - body    → Inter         (crisp, neutral SaaS prose)
 * - mono    → IBM Plex Mono  (data labels, prices, version stamps)
 *
 * Exposes the same CSS variables the token preset reads (--font-site-display /
 * -body / -mono). Re-exported from ../../active-fonts.ts and applied once on the
 * SiteShell/frame root via `fontVars`. Swap families here to restyle the theme.
 *
 * Fonts are vendored as local .woff2 files (@fontsource packages): builds
 * never call fonts.googleapis.com, so offline or proxy-restricted CI runs
 * compile identically.
 */
import localFont from 'next/font/local';

export const fontDisplay = localFont({
  src: './fonts/sora-latin-wght-normal.woff2',
  variable: '--font-site-display',
  display: 'swap',
  weight: '100 800',
});

export const fontBody = localFont({
  src: './fonts/inter-latin-wght-normal.woff2',
  variable: '--font-site-body',
  display: 'swap',
  weight: '100 900',
});

export const fontMono = localFont({
  src: [
    {
      path: './fonts/ibm-plex-mono-latin-400-normal.woff2',
      weight: '400',
    },
    {
      path: './fonts/ibm-plex-mono-latin-500-normal.woff2',
      weight: '500',
    },
    {
      path: './fonts/ibm-plex-mono-latin-600-normal.woff2',
      weight: '600',
    },
  ],
  variable: '--font-site-mono',
  display: 'swap',
});

/** Apply on a wrapping element to expose every --font-site-* CSS variable. */
export const fontVars = `${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`;
