# Performance and Search Console baseline

Review date: **2026-10-31**

## Field data status

Google Search Console field data for `phantombladezero.live` was **not available to this implementation run**. The browser could not open the property, and the repository contains no first-party Search Console export. Therefore LCP, INP, and CLS remain `unknown`; no Lighthouse or local-browser result is presented as Search Console evidence.

The current good Core Web Vitals thresholds used for later review are:

| Metric | Good threshold | Field evaluation |
| --- | ---: | --- |
| LCP | ≤ 2.5 seconds | 75th percentile |
| INP | ≤ 200 milliseconds | 75th percentile |
| CLS | ≤ 0.1 | 75th percentile |

Reference: [Google Search Central — Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals).

## Implementation evidence from this release

- Mobile hero: the first key art remains unchanged after seven seconds at a real 390 × 844 emulated viewport; carousel thumbnails are not visible below 768px.
- Responsive scan: `/`, `/zh`, English and Chinese search, and both complete-guide routes were tested at 320, 360, 390, 414, 480, 520, and 768px. Valid measurements reported no page overflow, masked clipping, or starved text.
- Negative control: the same scanner detected an intentional 1200px-wide element as 888px of overflow at 320px, confirming that the scan was capable of failing.
- Build evidence: 54 static pages generated; typecheck, lint, formatting, and 70 site validation checks passed. These are implementation and lab checks, not field Core Web Vitals.

## Required GSC export for the next field review

Export or grant read access to the Core Web Vitals and Search performance reports, then record:

- property type and exact property;
- mobile and desktop separately;
- report date and 28-day field window;
- good / needs improvement / poor URL groups for LCP, INP, and CLS;
- representative affected URLs;
- Search performance date range, search type, country, device, page/query dimensions, and whether data is final or fresh.

Recheck after enough real-user data has accumulated following this deployment. Search Console groups URLs and uses field data; it should not be compared one-to-one with a single Lighthouse run.
