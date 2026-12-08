/**
 * Shipsite's event record — the one way the site reports a visit or a key
 * action to /api/_site/events.
 *
 * The plan's Events section wants every event written at the moment it
 * happens, so callers call trackEvent from the handler that already runs at
 * that moment (a click, a copy, a submit) and trackPageView from wherever the
 * path is entered. Nothing is replayed in a batch on page load: an event that
 * did not happen leaves no row.
 */

export type EventProps = Record<string, string | number | boolean | null>;

const ENDPOINT = '/api/_site/events';

/**
 * Report one event now.
 *
 * Failures are swallowed on purpose: measurement must never break a click.
 * sendBeacon is preferred because a link click navigates away and cancels a
 * plain fetch; keepalive covers browsers that fall through to fetch.
 */
export function trackEvent(name: string, props: EventProps = {}): void {
  if (typeof window === 'undefined') return;
  const path = window.location.pathname;
  const body = JSON.stringify({ name, path, props });
  if (typeof navigator.sendBeacon === 'function') {
    const blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon(ENDPOINT, blob)) return;
  }
  void fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

/** A visit: one page_view per path, reported when the path is entered. */
export function trackPageView(props: EventProps = {}): void {
  trackEvent('page_view', props);
}
