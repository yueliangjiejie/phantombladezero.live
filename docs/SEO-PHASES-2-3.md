# SEO phases 2 and 3: execution status

Status checked: **2026-11-01**. The phase windows below follow the previously agreed 12-week plan. This document tracks delivery separately from search outcomes.

## Phase 1 — implemented and deployed

The mobile static hero, site search, complete-guide pillar, contextual links, breadcrumb data, content inventory, and live deployment are complete. See [content inventory](CONTENT-INVENTORY.md) and [GSC baseline](PERFORMANCE-BASELINE.md) for the evidence and limits.

## Phase 2 — weeks 3–6: content clusters and internal links

**Status: in progress, not complete.** The 2026-10-31 release added six of the planned 8–10 additional canonical articles in English and Chinese, localized article structured data, and build-time dead-link and orphan-guide checks. Four articles are dated official-news archive pages; two answer distinct controller/display and Steam edition questions. A later key-art reference brought the library to 16 canonical guide articles, each with a Chinese counterpart. This count is published pages, not indexed pages.

| Remaining work | Next action | Completion evidence |
| --- | --- | --- |
| Reach the 8–10 additional article target | Publish 2–4 more distinct reader tasks only after opening a current official source, a dated patch note, or a clearly attributed hands-on source. Prioritize graphics settings by performance target, a current controls reference, a verified additional boss, or post-launch patch history as evidence allows. | Each new article has EN/ZH versions, a dated source check, useful specifics, links to/from the pillar and its cluster, a content-inventory row, and passing site validation. Do not create pages only to hit the number. |
| Keep the link graph healthy | Run `pnpm validate:site` after content changes; review links in the article body and the pillar. The validator now fails on unknown internal targets, wrong-language links, and guide pages with no contextual inbound link. | Zero broken internal links and zero orphan guide articles in both languages; live links return the intended page. |
| Refresh time-sensitive launch material | Compare official post-launch notices with the day-one patch, driver advice, combat summaries, and boss pages before changing guidance. | Changed claims link to the newer primary source and carry a new last-checked date; historical notices remain clearly dated. |

## Phase 3 — weeks 7–12: content gap, trust, and measured refresh

**Status: scheduled for review, not complete.** The first GSC observation on 2026-10-31 showed zero search impressions and clicks, indexing data still processing, and insufficient real-user Core Web Vitals data. The sitemap was submitted successfully but had last been read on 2026-10-30. These observations cannot yet support a ranking, query-gap, or LCP/INP/CLS outcome claim.

| Remaining work | Start condition and action | Completion evidence |
| --- | --- | --- |
| Content-gap research | When GSC has page/query impressions, compare actual queries and landing pages with relevant competing game guides. Use an Ahrefs export if available; otherwise record the public source and limits of a manual comparison. | A dated, source-backed priority list with query intent, existing competing page, proposed unique contribution, and publication gate. |
| Community and editorial links | Prepare a source-backed guide or data story and identify a relevant community/media discussion. Obtain the account and review the exact outgoing post or pitch before sending it. | Published contributions and referring links are recorded with URL/date; no unsolicited mass posting or fabricated “player review” dataset. |
| Search and engagement review | Once GSC has enough data, inspect 28-day queries, pages, devices, countries, CTR, and indexing status. Rework weak openings and next-step links only where page-level evidence identifies a problem. Compare bounce/engagement in the analytics service using the same date range. | Before/after page notes with GSC or analytics export dates; measurement changes are not described as guaranteed ranking gains. |
| Field performance and video | Recheck GSC mobile/desktop Core Web Vitals when URL groups appear. Add a video guide only when there is an attributable, usable video and the article benefits from it. | Recorded LCP, INP, CLS groups or an explicit “insufficient data” result; video source, rights, and page context documented. |

The active **weekly Monday 09:00 site audit** checks the live site, links/orphans, official announcements, and GSC when data appears. It reports actionable changes; it does not itself publish new articles, send community posts, or make a future milestone complete.

## International release gate and other search engines

**Status: staged multilingual release; full locales remain incomplete.** On 2026-11-01, German, Spanish, Brazilian Portuguese, and Russian each published a localized news hub, four source-checked official-news articles, a getting-started guide, a complete-guide reading map, two dated historical preview pages, a game overview, and a Steam Deluxe upgrade explanation out of 16 English/Chinese guide topics. The shared homepage, search, other guide pages, UGC, and legal pages still need localization. Links to untranslated guides explicitly identify the English destination.

Before activating each full locale, complete its page inventory and editorial review: translate the linked guides and shared interface, check terminology and dated claims against cited sources, remove English fallbacks, and inspect 320px and 390px layouts. The site validator still fails an active locale when a guide article has no locale-specific MDX file. The staged release is limited to paths with complete translated bodies, self-canonicals, reciprocal `hreflang`, and sitemap entries. Prioritize further translation using dated country and query data when enough data exists; a few Dutch or Polish visits alone do not establish search demand for a particular translation.

English and Chinese remain the only language variants advertised for pages outside the published news, getting-started, complete-guide, weapons-preview, Seven-Star preview, game-overview, and Deluxe-upgrade family. The Legends wall and its API remain outside the sitemap, and the Legends page carries `noindex`. Keep the favicon URL stable; review the existing brand icon at favicon and touch-icon sizes before any replacement. Do not add ads while the site's search and mobile baselines remain unsettled. Judge a ranking change from page-level evidence and a meaningful observation window, not a 24-hour comparison.

The site is present in both Bing Webmaster Tools and Yandex Webmaster accounts. Bing accepted `/sitemap.xml` for processing on 2026-11-01 (Beijing time); its current status is **Processing**, with no crawl date or discovered URLs yet. Yandex's Sitemap files tool is temporarily read-only and cannot accept a submission; its Summary data is also paused. See [SEO operations](SEO-OPERATIONS.md) for the account-level observations. Neither state proves indexing.
