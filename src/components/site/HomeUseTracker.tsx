'use client';

import { useEffect, useRef } from 'react';

type PlausibleProps = Record<string, string>;

type PlausibleFn = (
  event: string,
  options?: { props?: PlausibleProps }
) => void;

type AnalyticsWindow = Window & { plausible?: PlausibleFn };

// Keys that count as a real activation on focusable/clickable elements.
const ACTIVATION_KEYS = new Set(['Enter', ' ', 'Spacebar']);

function isHomePath(pathname: string): boolean {
  return pathname.replace(/\/+$/, '') === '';
}

function toProp(value: string | null | undefined, fallback: string): string {
  const normalized = (value ?? '').replace(/\s+/g, ' ').trim();
  return normalized ? normalized.slice(0, 80) : fallback;
}

function sectionLabel(node: Element | null): string {
  const section = node?.closest('[data-home-section]');
  const sectionName = section?.getAttribute('data-home-section')?.trim();
  if (sectionName) {
    return sectionName;
  }

  const landmarkSelectors = 'main, section, article, header, footer, nav, form';
  const landmark = node?.closest(landmarkSelectors);
  if (!landmark) {
    return node ? node.tagName.toLowerCase() : 'document';
  }

  const tag = landmark.tagName.toLowerCase();
  const id = landmark.getAttribute('id')?.trim();
  return id ? `${tag}#${id}` : tag;
}

function targetLabel(node: Element | null): string {
  if (!node) {
    return 'document';
  }
  const tag = node.tagName.toLowerCase();
  const label = toProp(node.getAttribute('aria-label') ?? node.textContent, '');
  return label ? `${tag}:${label}` : tag;
}

function resolveNode(eventTarget: EventTarget | null): Element | null {
  if (eventTarget instanceof Element) {
    return eventTarget;
  }
  if (eventTarget instanceof Node) {
    return eventTarget.parentElement;
  }
  return null;
}

/**
 * Sends the funnel `use` event once per page view, on the first real visitor
 * interaction of the homepage. Renders nothing and leaves the DOM, styles and
 * existing interactions untouched (capture listeners only, no preventDefault).
 */
export function HomeUseTracker() {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) {
      return;
    }
    if (!isHomePath(window.location.pathname)) {
      return;
    }

    const send = (action: string, eventTarget: EventTarget | null) => {
      if (sent.current) {
        return;
      }
      const plausible = (window as AnalyticsWindow).plausible;
      if (typeof plausible !== 'function') {
        return;
      }
      const node = resolveNode(eventTarget);
      sent.current = true;
      plausible('use', {
        props: {
          locale: toProp(document.documentElement.lang, 'en'),
          path: toProp(window.location.pathname, '/'),
          action,
          element: toProp(sectionLabel(node), 'unknown'),
          target: targetLabel(node),
        },
      });
    };

    const handleClick = (event: MouseEvent) => {
      send('click', event.target);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!ACTIVATION_KEYS.has(event.key)) {
        return;
      }
      send('keydown', event.target);
    };

    document.addEventListener('click', handleClick, true);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, []);

  return null;
}
