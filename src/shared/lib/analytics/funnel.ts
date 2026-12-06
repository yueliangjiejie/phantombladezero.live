/**
 * Funnel event tracking — a thin fan-out over the analytics pipelines this
 * repository already ships. No new third-party service is introduced.
 *
 * Existing integrations, both optional at runtime:
 *   - Microsoft Clarity: bootstrapped by src/components/site/ClarityScript.tsx,
 *     which installs the queued `window.clarity` snippet. Custom events go out
 *     as `clarity('event', name)`; that API carries a name only, so scalar
 *     context is mirrored as custom tags via `clarity('set', key, value)`.
 *     Calls made before the bootstrap runs are queued by the snippet itself.
 *   - Plausible: the `window.plausible` snippet, already called the same way
 *     from ShareActions.tsx, which accepts structured props.
 *
 * Everything is guarded, so firing before a snippet loads (or with analytics
 * disabled, e.g. no NEXT_PUBLIC_CLARITY_ID) is a safe no-op, and an analytics
 * failure can never break the interaction it observes.
 */

type FunnelEventProps = {
  /** Viewer locale when the caller knows it (e.g. 'en' | 'zh'). */
  locale?: string;
  /** Page path at action time; defaults to the current location pathname. */
  path?: string;
  /** The page element the action happened on (e.g. 'hero-carousel'). */
  element?: string;
  /** Extra scalar detail about the action (which control, which slide). */
  detail?: string;
};

type AnalyticsWindow = Window & {
  clarity?: (...args: unknown[]) => void;
  plausible?: (
    event: string,
    options?: { props?: Record<string, string> }
  ) => void;
};

/**
 * Emit a funnel event into every analytics pipeline that is present. Client
 * only — meant to be called from event handlers in client components.
 */
export function trackFunnelEvent(
  event: string,
  props: FunnelEventProps = {}
): void {
  if (typeof window === 'undefined') return;

  try {
    const context: Record<string, string> = {
      path: props.path ?? window.location.pathname,
    };
    if (props.locale) context.locale = props.locale;
    if (props.element) context.element = props.element;
    if (props.detail) context.detail = props.detail;

    const { clarity, plausible } = window as AnalyticsWindow;

    if (typeof clarity === 'function') {
      clarity('event', event);
      for (const [key, value] of Object.entries(context)) {
        clarity('set', key, value);
      }
    }

    if (typeof plausible === 'function') {
      plausible(event, { props: context });
    }
  } catch {
    // Analytics must never break the interaction it observes.
  }
}
