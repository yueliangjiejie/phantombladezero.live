import '@/config/style/global.css';

import type { Metadata, Viewport } from 'next';
import { ClarityScript } from '@/components/site/ClarityScript';

import { envConfigs } from '@/config';

export const metadata: Metadata = {
  metadataBase: new URL(envConfigs.app_url),
  icons: {
    // Brand assets live in public/ and are listed in src/generated/asset-manifest.json.
    icon: [
      { url: envConfigs.app_favicon, type: 'image/png', sizes: '256x256' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: [envConfigs.app_favicon],
    apple: [
      { url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' },
    ],
  },
  openGraph: {
    images: [envConfigs.app_preview_image],
  },
  twitter: {
    card: 'summary_large_image',
    images: [envConfigs.app_preview_image],
  },
};

// Next injects a viewport meta automatically; declare it here (rather than a
// hand-written <meta> in <head>) so there's exactly ONE viewport tag, not two.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

// Root layout. <html>/<body> are rendered in app/[locale]/layout.tsx so the
// lang attribute can use the route locale during static generation. The four
// news-only locales provide their own layout; root-level handlers (sitemap,
// robots, llms.txt) need no <html>.
//
// ClarityScript mounts here — above every locale layout, including the
// news-only ones — so every document route ships the Clarity loader.
// app/[locale]/layout.tsx also renders it inside <head>; the snippet is
// idempotent (it returns early once window.clarity exists), so pages that
// pass through both layouts still bootstrap Clarity exactly once.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <ClarityScript />
      {children}
    </>
  );
}
