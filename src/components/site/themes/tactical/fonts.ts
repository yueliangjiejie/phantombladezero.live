/**
 * Font loading for the TACTICAL CONSOLE theme (next/font, self-hosted, no CLS).
 *
 * - display → Space Grotesk (geometric, tight headings)
 * - body    → DM Sans       (clean, readable prose)
 * - mono    → JetBrains Mono (data labels, prices, version stamps)
 *
 * Exposes the same CSS variables the token preset reads (--font-site-display /
 * -body / -mono). Re-exported from ../../active-fonts.ts and applied once on the
 * SiteShell/frame root via `fontVars`. Swap families here to restyle the theme.
 *
 * Fonts are vendored as local .woff2 files (Google Fonts / @fontsource
 * packages): builds never call fonts.googleapis.com, so offline or
 * proxy-restricted CI runs (e.g. a work laptop behind an allowlist) compile
 * exactly the same as unrestricted runners. Weights stay identical to the
 * previous google-loader setup.
 */
import localFont from 'next/font/local';

// next/font/local derives the @font-face family name from the constant it is
// assigned to (there is no `family` option), and tokens.css / global.css /
// theme.css reference these exact names. Renaming a constant here — e.g. to
// `fontDisplay` — silently drops the theme to system fonts on zh pages.
const Space_Grotesk = localFont({
  src: './fonts/space-grotesk-latin-wght-normal.woff2',
  variable: '--font-site-display',
  display: 'swap',
  weight: '300 700',
});

const DM_Sans = localFont({
  src: './fonts/dm-sans-latin-wght-normal.woff2',
  variable: '--font-site-body',
  display: 'swap',
  weight: '100 1000',
});

const JetBrains_Mono = localFont({
  src: './fonts/jetbrains-mono-latin-wght-normal.woff2',
  variable: '--font-site-mono',
  display: 'swap',
  weight: '100 800',
});

export const fontDisplay = Space_Grotesk;
export const fontBody = DM_Sans;
export const fontMono = JetBrains_Mono;

/** Apply on a wrapping element to expose every --font-site-* CSS variable. */
export const fontVars = `${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`;
