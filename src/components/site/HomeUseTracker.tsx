'use client';

import { useEffect, useRef } from 'react';

type PlausibleFn = (
  event: string,
  options: { props: Record<string, string> }
) => void;

const ACTIVATION_KEYS = new Set([' ', 'Enter', 'Space', 'Spacebar']);
const TARGET_LABEL_MAX_CHARS = 48;

function isHomePath(pathname: string): boolean {
  return (pathname.replace(/\/+$/, '') || '/') === '/';
}

/** Nearest `data-home-section` value, else the enclosing semantic block. */
function resolveElement(target: EventTarget | null): string {
  if (!(target instanceof Element)) return 'page';
  const section = target.closest('[data-home-section]');
  if (section instanceof HTMLElement) {
    const labeled = section.getAttribute('data-home-section');
    if (labeled) return labeled;
  }
  const block = target.closest('section, article, form, main');
  if (block) return block.id || block.tagName.toLowerCase();
  return 'page';
}

/** tagName plus a truncated aria-label / text fallback, forced to a string. */
function describeTarget(target: EventTarget | null): string {
  if (!(target instanceof Element)) return 'unknown';
  const raw = target.getAttribute('aria-label') ?? target.textContent ?? '';
  const label = raw.replace(/\s+/g, ' ').trim();
  const truncated =
    label.length > TARGET_LABEL_MAX_CHARS
      ? `${label.slice(0, TARGET_LABEL_MAX_CHARS)}…`
      : label;
  return truncated ? `${target.tagName}: ${truncated}` : target.tagName;
}

/**
 * Funnel step "use" for the homepage. Plausible already counts visits, but
 * nothing showed whether visitors actually touch the homepage, so the first
 * click or activation-key keydown (Enter/Space) on "/" reports one `use`
 * event through the existing self-hosted Plausible channel — the same
 * `window.plausible` that ShareActions / ArticleFeedback call — with string
 * context (locale, path, action, element, target).
 *
 * One event per page view (ref flag). Capture-phase listeners so the page's
 * own handlers run untouched (no preventDefault / stopPropagation); missing
 * `window.plausible` is a silent no-op. Renders nothing, adds no dependency
 * or third-party script. Rendered by HomeBlocks, which every locale homepage
 * entry already renders; normalized paths other than "/" never report.
 */
export function HomeUseTracker() {
  const sentRef = useRef(false);

  useEffect(() => {
    // Only activate on the unprefixed homepage; localized homepages (e.g.
    // /zh) render HomeBlocks too but must never report. Checked again at
    // event time in case the URL changed since mount.
    if (!isHomePath(window.location.pathname)) return;

    const handleFirstUse = (event: Event) => {
      if (sentRef.current) return;
      const action: 'click' | 'keydown' =
        event.type === 'keydown' ? 'keydown' : 'click';
      if (action === 'keydown') {
        const { key } = event as KeyboardEvent;
        if (typeof key !== 'string' || !ACTIVATION_KEYS.has(key)) return;
      }
      if (!isHomePath(window.location.pathname)) return;

      // Exactly one funnel event per page view, whatever happens below —
      // the tracker never retries or duplicates.
      sentRef.current = true;
      try {
        const { plausible } = window as { plausible?: PlausibleFn };
        if (typeof plausible !== 'function') return;
        plausible('use', {
          props: {
            locale: document.documentElement.lang || 'en',
            path: window.location.pathname,
            action,
            element: resolveElement(event.target),
            target: describeTarget(event.target),
          },
        });
      } catch {
        // Analytics is best-effort; never surface failures to visitors.
      }
    };

    document.addEventListener('click', handleFirstUse, true);
    document.addEventListener('keydown', handleFirstUse, true);
    return () => {
      document.removeEventListener('click', handleFirstUse, true);
      document.removeEventListener('keydown', handleFirstUse, true);
    };
  }, []);

  return null;
}
