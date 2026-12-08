'use client';

import { useEffect } from 'react';

import siteConfig from '../../../lib/site-config.json';

type PlausibleTags = {
  src?: string;
  domain?: string;
};

type AnalyticsTagsConfig = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: PlausibleTags;
};

type ClarityStub = ((...args: unknown[]) => void) & { q?: unknown[][] };

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: ClarityStub;
};

// Shipsite keeps lib/site-config.json current from the owner's settings, so the
// ids come from the config and never from the build environment.
const analyticsTags = (
  siteConfig as unknown as { analyticsTags?: AnalyticsTagsConfig }
).analyticsTags;

const GA4_SRC = 'https://www.googletagmanager.com/gtag/js?id=';
const CLARITY_SRC = 'https://www.clarity.ms/tag/';
const GTM_SRC = 'https://www.googletagmanager.com/gtm.js?id=';
const CLOUDFLARE_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';

function appendScript(src: string, attributes: Record<string, string> = {}) {
  const scripts = Array.from(document.head.querySelectorAll('script'));
  const duplicate = scripts.some(
    (script) => script.getAttribute('src') === src
  );
  // The locale layout still ships its own Clarity and Plausible tags; skip a
  // vendor that is already on the page so traffic is not counted twice.
  if (duplicate) return;

  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  for (const [name, value] of Object.entries(attributes)) {
    script.setAttribute(name, value);
  }
  document.head.appendChild(script);
}

/**
 * Loads the owner's analytics tags from lib/site-config.json.
 *
 * Renders nothing. The scripts are appended from an effect, so they run only in
 * the browser, and only for production builds — previews never report traffic
 * to the live properties. Booting each vendor is ordinary code here; no script
 * text is ever assembled.
 */
export function AnalyticsTags(): null {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production') return;
    if (!analyticsTags) return;

    const tags = analyticsTags;
    const analyticsWindow = window as AnalyticsWindow;

    if (tags.ga4) {
      const dataLayer = analyticsWindow.dataLayer || [];
      analyticsWindow.dataLayer = dataLayer;
      const gtag = (...args: unknown[]) => {
        dataLayer.push(args);
      };
      analyticsWindow.gtag = gtag;
      gtag('js', new Date());
      gtag('config', tags.ga4);
      appendScript(`${GA4_SRC}${tags.ga4}`);
    }

    if (tags.clarity) {
      if (!analyticsWindow.clarity) {
        const queue: unknown[][] = [];
        const stub: ClarityStub = (...args: unknown[]) => {
          queue.push(args);
        };
        stub.q = queue;
        analyticsWindow.clarity = stub;
      }
      appendScript(`${CLARITY_SRC}${tags.clarity}`);
    }

    if (tags.gtm) {
      const dataLayer = analyticsWindow.dataLayer || [];
      analyticsWindow.dataLayer = dataLayer;
      dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      appendScript(`${GTM_SRC}${tags.gtm}`);
    }

    if (tags.cloudflare) {
      appendScript(CLOUDFLARE_SRC, {
        'data-cf-beacon': JSON.stringify({ token: tags.cloudflare }),
      });
    }

    const plausible = tags.plausible;
    if (plausible?.src) {
      appendScript(
        plausible.src,
        plausible.domain ? { 'data-domain': plausible.domain } : {}
      );
    }
  }, []);

  return null;
}
