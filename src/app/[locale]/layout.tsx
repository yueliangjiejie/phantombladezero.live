import { notFound } from 'next/navigation';
import Script from 'next/script';
import { BackToTop } from '@/components/site/BackToTop';
import { ClarityScript } from '@/components/site/ClarityScript';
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
// sits above the [locale] segment and can't read params.locale. Publication
// locales render through this shell. The news-only locales (de, es, pt, ru)
// use NewsLayout, which has to include the same document-level tags.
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
        {/* Analytics gate + Plausible manual pageview. Runs before every
         * analytics loader. Zero send when: automation (navigator.webdriver),
         * a QA probe marker ([data-qa] attribute, __SHIPSITE_PROBE class or
         * sessionStorage key), or a non-production hostname (previews,
         * localhost). Manual Plausible mode sends only a pageview whose u is
         * origin + pathname — no query string, so /search?q= never leaves. */}
        <Script id="plausible-queue" strategy="beforeInteractive">
          {`(function(){
try{
var ok = location.hostname === "phantombladezero.live" || /(^|\.)phantombladezero\.live$/.test(location.hostname);
var probeHit = false;
try{ probeHit = document.querySelector("[data-qa],[class*='__SHIPSITE_PROBE']") !== null; }catch(e){}
var sessionHit = false;
try{ sessionHit = window.sessionStorage.getItem("__SHIPSITE_PROBE") !== null; }catch(e){}
window.__SHIPSITE_ANALYTICS_BLOCKED = !ok || navigator.webdriver === true || probeHit || sessionHit;
}catch(e){ window.__SHIPSITE_ANALYTICS_BLOCKED = true; }
window.plausible = window.plausible || function(){(window.plausible.q = window.plausible.q || []).push(arguments);};
if(!window.__SHIPSITE_ANALYTICS_BLOCKED){
window.plausible("pageview", { u: location.origin + location.pathname });
var lastPath = location.pathname;
var trackPage = function(){
if(location.pathname !== lastPath){ lastPath = location.pathname; window.plausible("pageview", { u: location.origin + location.pathname }); }
};
var pushState = history.pushState;
history.pushState = function(){ pushState.apply(this, arguments); trackPage(); };
window.addEventListener("popstate", trackPage);
}
})();`}
        </Script>
        <Script
          src="https://plausible.shipsolo.io/js/script.manual.js"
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
if (!window.__SHIPSITE_ANALYTICS_BLOCKED) { gtag('config', '${gaId}'); }`}
            </Script>
          </>
        )}
        {/* AdSense loader in <head>: site verification + ad serving. The pub
         * ID is also declared in public/ads.txt; keep the two in sync. */}
        <script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9996546501696954"
          crossOrigin="anonymous"
          async
        />
        <ClarityScript />
      </head>
      <body suppressHydrationWarning className="overflow-x-hidden">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        <BackToTop label={locale === 'zh' ? '回到顶部' : 'Back to top'} />
      </body>
    </html>
  );
}
