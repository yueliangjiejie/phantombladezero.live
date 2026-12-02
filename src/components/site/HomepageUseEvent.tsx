'use client';

import { useEffect } from 'react';

/**
 * Homepage-only funnel probe: the first time a real visitor actually uses the
 * homepage main content (a link, a button, a role=button control or a form
 * field), send ONE `use` event through the site's existing Plausible channel
 * (`window.plausible`, injected in src/app/[locale]/layout.tsx). No new
 * dependency, no extra endpoint, no change to the page itself.
 *
 * Rules baked in here:
 *   - only elements inside <main id="main-content"> count (header/nav/footer
 *     and pure scrolling are ignored),
 *   - at most one event per mounted page load,
 *   - the listener never calls preventDefault(), so navigation and the
 *     existing interactions behave exactly as before.
 */
const INTERACTIVE_SELECTOR =
  'a[href], button, [role="button"], input, select, textarea, summary';
const MAIN_SELECTOR = 'main#main-content';
const EXCLUDED_SELECTOR = 'header, nav, footer';

type PlausibleFn = (
  event: string,
  options?: { props?: Record<string, string> }
) => void;

function getPlausible(): PlausibleFn | undefined {
  const candidate = (window as unknown as { plausible?: unknown }).plausible;
  return typeof candidate === 'function'
    ? (candidate as PlausibleFn)
    : undefined;
}

/** Same-origin links report their path; anything else reports a short label. */
function describeTarget(element: Element): string {
  if (element instanceof HTMLAnchorElement) {
    const href = element.getAttribute('href');
    if (href) {
      try {
        const url = new URL(href, window.location.href);
        return url.origin === window.location.origin
          ? url.pathname
          : url.hostname;
      } catch {
        return href.slice(0, 120);
      }
    }
  }
  const ariaLabel = element.getAttribute('aria-label')?.trim();
  if (ariaLabel) return ariaLabel.slice(0, 80);
  const id = element.getAttribute('id');
  if (id) return `#${id}`;
  const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
  return text ? text.slice(0, 80) : element.tagName.toLowerCase();
}

export function HomepageUseEvent({ locale }: { locale?: string }) {
  useEffect(() => {
    let sent = false;

    const report = (action: 'click' | 'keyboard', element: Element) => {
      if (sent) return;
      const plausible = getPlausible();
      if (!plausible) return;
      sent = true;

      const props: Record<string, string> = {
        source: 'homepage-main',
        action,
        element: element.tagName.toLowerCase(),
        target: describeTarget(element),
        path: window.location.pathname,
      };
      const resolvedLocale =
        locale || document.documentElement.getAttribute('lang') || '';
      if (resolvedLocale) props.locale = resolvedLocale;

      try {
        plausible('use', { props });
      } catch {
        // Analytics must never interrupt the visitor's interaction.
      }
    };

    const resolveElement = (event: Event): Element | null => {
      const target = event.target;
      if (!(target instanceof Element)) return null;
      const element = target.closest(INTERACTIVE_SELECTOR);
      if (!element) return null;
      if (!element.closest(MAIN_SELECTOR)) return null;
      if (element.closest(EXCLUDED_SELECTOR)) return null;
      return element;
    };

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      const element = resolveElement(event);
      if (!element) return;
      report('click', element);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const isActivationKey =
        event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar';
      if (!isActivationKey) return;
      const element = resolveElement(event);
      if (!element) return;
      // Space/Enter inside a text field is typing, not using the page tools.
      if (
        element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement ||
        element instanceof HTMLSelectElement
      ) {
        return;
      }
      if (event.key !== 'Enter' && element instanceof HTMLAnchorElement) return;
      report('keyboard', element);
    };

    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [locale]);

  return null;
}
