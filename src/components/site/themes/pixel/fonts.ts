/**
 * Font loading for the PIXEL HUD theme preset (next/font, self-hosted, no CLS).
 *
 * The pixel look uses a ROUNDED BOLD display face (Fredoka), NOT an 8-bit
 * pixel font — pixel fonts (Press Start 2P et al.) wreck prose readability and
 * SEO. The pixel feel comes from frames / hard shadows / bevels. See
 * docs/PITFALLS.md.
 *
 * - display / body  → Fredoka       (rounded, bold-capable, readable for prose)
 * - mono            → JetBrains Mono (tiny data labels, prices, version stamps)
 *
 * These expose the same CSS variables the pixel token preset reads
 * (--font-site-display / -body / -mono). Import `fontVars` and apply it once on
 * the SiteShell root so header + footer get it too. Only wired up when the
 * pixel theme is active — see docs/THEMES.md. Swap the families here to use a
 * different display/body font with the same machinery.
 *
 * Fonts are vendored as local .woff2 files (@fontsource packages): builds
 * never call fonts.googleapis.com, so offline or proxy-restricted CI runs
 * compile identically.
 */
import localFont from 'next/font/local';

export const fontDisplay = localFont({
  src: './fonts/fredoka-latin-wght-normal.woff2',
  variable: '--font-site-display',
  display: 'swap',
  weight: '300 700',
});

export const fontBody = localFont({
  src: './fonts/fredoka-latin-wght-normal.woff2',
  variable: '--font-site-body',
  display: 'swap',
  weight: '300 700',
});

export const fontMono = localFont({
  src: './fonts/jetbrains-mono-latin-wght-normal.woff2',
  variable: '--font-site-mono',
  display: 'swap',
  weight: '100 800',
});

/** Apply on a wrapping element to expose every --font-site-* CSS variable. */
export const fontVars = `${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`;
