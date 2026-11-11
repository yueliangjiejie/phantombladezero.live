import { notFound } from 'next/navigation';
import Script from 'next/script';
import { BackToTop } from '@/components/site/BackToTop';
import { SiteJsonLd } from '@/components/site/SiteJsonLd';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';

import { routing } from '@/core/i18n/config';
import { siteMetadata } from '@/shared/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return siteMetadata(locale);
}

// <html lang> + <body> live here (not the root layout) so the lang attribute
// reflects the actual route locale during static generation — the root layout
// sits above the [locale] segment and can't read params.locale. All page
// routes are nested under [locale], so this covers every rendered page.
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID || '';
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID || '';

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <meta name="msvalidate.01" content="DDD86DE1BE2345E8598AD795CD2A12EC" />
        <meta name="yandex-verification" content="0f6223ae56012a1b" />
        {/* Baidu Search Resource Platform. Without this the site cannot claim its
         * own sitemap there, and a foreign-hosted site with no ICP filing has to
         * wait 1-2 months for organic discovery instead. Baidu requires the tag
         * to stay in place or the verification lapses. */}
        <meta name="baidu-site-verification" content="codeva-ZyDc4ys09S" />
        {/* Site-wide @graph: WebSite + Organization + VideoGame, cross-linked
         * by @id. Per-page Article JSON-LD references #website / #game. */}
        <SiteJsonLd />
        <Script id="plausible-queue" strategy="beforeInteractive">
          {`window.plausible = window.plausible || function(){(window.plausible.q = window.plausible.q || []).push(arguments);};`}
        </Script>
        <Script
          src="https://plausible.shipsolo.io/js/script.js"
          data-domain="phantombladezero.live"
          defer
          strategy="beforeInteractive"
        />
        {/* First-party, cookieless traffic + geo collector (MoonAI infra).
         * sessionStorage (not cookies) → page_path / referrer host / device
         * type / engagement seconds only. Passed via next/script so
         * document.currentScript.dataset resolves; afterInteractive keeps it
         * off the first-paint critical path. */}
        <Script
          id="moonai-traffic"
          src="https://moonai-geo.com/site-traffic.js"
          data-site-id="6f3fd539-3a15-4dfb-bfc6-cff769db3bbf"
          data-endpoint="https://api.moonai-geo.com/functions/v1/collect-site-traffic"
          defer
          strategy="afterInteractive"
        />
        {/* GA must load in <head> with beforeInteractive — afterInteractive at
         * the end of <body> can miss the initial pageview on fast navigations,
         * so analytics under-reports. See docs/PITFALLS.md. */}
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="beforeInteractive"
            />
            <Script id="ga" strategy="beforeInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
        {/* AdSense loader in <head>: site verification + ad serving. The pub
         * ID is also declared in public/ads.txt; keep the two in sync. */}
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9996546501696954"
          crossOrigin="anonymous"
          strategy="beforeInteractive"
        />
      </head>
      <body suppressHydrationWarning className="overflow-x-hidden">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        <BackToTop label={locale === 'zh' ? '回到顶部' : 'Back to top'} />

        {clarityId && (
          <Script id="clarity" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${clarityId}");`}
          </Script>
        )}
      </body>
    </html>
  );
}
