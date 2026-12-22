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
        {/* Plausible: single instance, gated + manual pageview mode.
         * Blocked (no request at all) when ANY of:
         *  - hostname is not the production domain (preview/non-prod → zero send)
         *  - navigator.webdriver is true (automated browsers)
         *  - a QA/probe marker is present: window.__SHIPSITE_PROBE,
         *    sessionStorage['__SHIPSITE_PROBE'], or [data-qa]/[data-qa-probe]/
         *    [data-shipsite-probe] in the DOM (checked after DOM parse so
         *    body-level markers are seen).
         * Manual mode: script.manual.js only. Pageviews are sent explicitly
         * with u = origin + pathname (query string stripped), so /search's q
         * never reaches Plausible. Event names sent by components via the
         * window.plausible queue are unchanged. */}
        <Script id="plausible-loader" strategy="beforeInteractive">
          {`(function(){
  function isProbe(){
    if (window.__SHIPSITE_PROBE === true) return true;
    try { if (sessionStorage.getItem('__SHIPSITE_PROBE')) return true; } catch(e){}
    try { if (!!document.querySelector('[data-qa],[data-qa-probe],[data-shipsite-probe]')) return true; } catch(e){}
    return false;
  }
  function blocked(){
    return location.hostname !== 'phantombladezero.live'
      || navigator.webdriver === true
      || isProbe();
  }
  window.plausible = window.plausible || function(){(window.plausible.q = window.plausible.q || []).push(arguments);};
  function cleanUrl(){ return location.origin + location.pathname; }
  function start(){
    if (window.__PBZ_PLAUSIBLE_STARTED) return;
    window.__PBZ_PLAUSIBLE_STARTED = true;
    if (blocked()) {
      window.plausible = function(){};
      window.plausible.q = [];
      return;
    }
    var s = document.createElement('script');
    s.src = 'https://plausible.shipsolo.io/js/script.manual.js';
    s.setAttribute('data-domain', 'phantombladezero.live');
    s.defer = true;
    document.head.appendChild(s);
    var last = cleanUrl();
    function pageview(){
      var u = cleanUrl();
      if (u === last) return;
      last = u;
      window.plausible('pageview', { u: u });
    }
    var push = history.pushState, replace = history.replaceState;
    history.pushState = function(){ push.apply(this, arguments); pageview(); };
    history.replaceState = function(){ replace.apply(this, arguments); pageview(); };
    window.addEventListener('popstate', pageview);
    window.plausible('pageview', { u: cleanUrl() });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();`}
        </Script>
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
