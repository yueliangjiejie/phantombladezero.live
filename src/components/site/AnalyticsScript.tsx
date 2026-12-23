import Script from 'next/script';

import { ANALYTICS_BOOTSTRAP } from '@/shared/lib/site-analytics';

export function AnalyticsScript() {
  // Both document shells include exactly one instance, before other analytics.
  // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
  return (
    <Script id="pbz-analytics" strategy="beforeInteractive">
      {ANALYTICS_BOOTSTRAP}
    </Script>
  );
}
