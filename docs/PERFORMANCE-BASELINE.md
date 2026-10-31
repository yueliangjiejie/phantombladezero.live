# Performance and Search Console baseline

Review date: **2026-10-31**

## Field data status

The Google Search Console **domain property** for `phantombladezero.live` was reviewed in the signed-in browser on **2026-10-31**. The Core Web Vitals report was last updated **2026-10-29** and says that neither mobile nor desktop has enough real-user data from the past 90 days. LCP, INP, and CLS therefore remain `unknown`; no Lighthouse or local-browser result is presented as Search Console field evidence.

The current good Core Web Vitals thresholds used for later review are:

| Metric | Good threshold | Field evaluation |
| --- | ---: | --- |
| LCP | ≤ 2.5 seconds | 75th percentile |
| INP | ≤ 200 milliseconds | 75th percentile |
| CLS | ≤ 0.1 | 75th percentile |

Reference: [Google Search Central — Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals).

## Search Console observations — 2026-10-31

| Report | Observed state | Interpretation |
| --- | --- | --- |
| Search performance, Web, 3 months selected | 0 clicks, 0 impressions, 0% CTR, average position shown as 0; table has no queries | No usable query, country, device, or page baseline yet. The chart currently exposes only October 28, so do not interpret this as three months of measured traffic. |
| Page indexing | “Processing data; check back in about a day” | Indexed and excluded URL counts are not available yet. |
| Sitemaps | `https://phantombladezero.live/sitemap.xml` submitted October 30; last read October 30; status **Success**; 8 discovered pages | Submission and discovery do not establish indexing. This report predates the October 31 content expansion and needs a later reread. |
| Core Web Vitals | Insufficient mobile and desktop usage data in the preceding 90 days | No field LCP, INP, or CLS pass/fail claim is possible yet. |

These are readings from the Search Console UI, not an exported dataset. The site’s current sitemap and newly published pages were separately verified on the live domain on October 31.

## Implementation evidence from this release

- Mobile hero: the first key art remains unchanged after seven seconds at a real 390 × 844 emulated viewport; carousel thumbnails are not visible below 768px.
- Responsive scan: `/`, `/zh`, English and Chinese search, and both complete-guide routes were tested at 320, 360, 390, 414, 480, 520, and 768px. Valid measurements reported no page overflow, masked clipping, or starved text.
- Negative control: the same scanner detected an intentional 1200px-wide element as 888px of overflow at 320px, confirming that the scan was capable of failing.
- Phase-one build evidence: 54 static pages generated; typecheck, lint, formatting, and 70 site validation checks passed. The October 31 content expansion separately generated 68 static pages and passed 341 site checks. These are implementation and lab checks, not field Core Web Vitals.

## Next field review

When Search Console has enough data, record:

- property type and exact property;
- mobile and desktop separately;
- report date and 28-day field window;
- good / needs improvement / poor URL groups for LCP, INP, and CLS;
- representative affected URLs;
- Search performance date range, search type, country, device, page/query dimensions, and whether data is final or fresh.

Recheck after enough real-user data has accumulated following this deployment. Search Console groups URLs and uses field data; it should not be compared one-to-one with a single Lighthouse run.
