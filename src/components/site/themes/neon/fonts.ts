/**
 * Font loading for the NEON theme (next/font, self-hosted, no CLS).
 *
 * - display → Chakra Petch  (sharp, beveled techno-display headings)
 * - body    → Inter         (clean, highly readable prose)
 * - mono    → JetBrains Mono (data labels, prices, version stamps)
 *
 * Exposes the same CSS variables the token preset reads (--font-site-display /
 * -body / -mono). Re-exported from ../../active-fonts.ts and applied once on the
 * SiteShell/frame root via `fontVars`. Swap families here to restyle the theme.
 *
 * Fonts are vendored as local .woff2 files (@fontsource packages): builds
 * never call fonts.googleapis.com, so offline or proxy-restricted CI runs
 * compile identically. Chakra Petch has no variable cut — static per-weight
 * files, same weights as before via the google loader.
 */
import localFont from 'next/font/local';

export const fontDisplay = localFont({
  src: [
    {
      path: './fonts/chakra-petch-latin-400-normal.woff2',
      weight: '400',
    },
    {
      path: './fonts/chakra-petch-latin-500-normal.woff2',
      weight: '500',
    },
    {
      path: './fonts/chakra-petch-latin-600-normal.woff2',
      weight: '600',
    },
    {
      path: './fonts/chakra-petch-latin-700-normal.woff2',
      weight: '700',
    },
  ],
  variable: '--font-site-display',
  display: 'swap',
});

export const fontBody = localFont({
  src: './fonts/inter-latin-wght-normal.woff2',
  variable: '--font-site-body',
  display: 'swap',
  weight: '100 900',
});

export const fontMono = localFont({
  src: './fonts/jetbrains-mono-latin-wght-normal.woff2',
  variable: '--font-site-mono',
  display: 'swap',
  weight: '100 800',
});

/** Apply on a wrapping element to expose every --font-site-* CSS variable. */
export const fontVars = `${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`;
