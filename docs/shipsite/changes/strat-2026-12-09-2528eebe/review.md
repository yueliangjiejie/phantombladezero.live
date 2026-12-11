# Quality review — strat-2026-12-09-2528eebe

**Reviewed revision:** `d260f861f4054b961a1ff561977cfac5adfda154`
(task branch integrated into `shipsite/change-chg-bd06c51108e246f38b26-v1`)

**Pages in scope**

- `content/guides/guide/how-long-is-phantom-blade-zero.mdx` (EN)
- `content/guides/guide/how-long-is-phantom-blade-zero.zh.mdx` (ZH)

**Gate under review:** `pnpm quality:gate`,
which is `format:check` → `lint` → `typecheck` → `validate:site` → `build`
(see `package.json`).

**Method and limits.** This review ran with read-only access to the repository
snapshot: no shell, so no command was executed here. Every statement below is a
source-level verification of the pinned revision, plus the exact error text the
reviewer expects `validate:site` to emit. The authoritative gate result is the
one the runtime/CI records; this note is the evidence trail that result is
checked against, and it lists the two constraints the source predicts will fail.

---

## 1. Change acceptance

| Criterion (strat-2026-12-09-2528eebe) | Status | Evidence in source |
| --- | --- | --- |
| Answer-first opening with sourced lengths and date | PASS | Body opens with the method note (`They were last reviewed on **2026-11-25**; this page was published on **2026-12-09**`), the search-variant line, then `**Quick answer:** **Phantom Blade Zero takes about 20 to 25 hours for the main story** and **30 to 40+ hours for a completionist run**`, naming HowLongToBeat (~23 h / ~31.5 h), the director's pre-release estimate and the PowerPyx roadmap in the same block. ZH twin opens `**速答：** **《影之刃零》主线约 20 到 25 小时**，**全收集约 30 到 40 小时以上**`. |
| Per-section breakdown | PASS | EN: `## The numbers and where they come from` (4-row source table), `## Chapter and act breakdown` (4 acts, regions, effect on length), `## What lengthens or shortens a playthrough` (difficulty, side content, boss retries, route/backtracking, build familiarity, rushed runs), `## How long it takes to reach the endings`, `## FAQ` (6 entries matching the FAQ frontmatter), `## Sources and related guides`. ZH mirrors all six sections. |
| Internal links to existing guides (boss order, weapons, official sources) | PARTIAL — see R1 | Outbound links present: `/guides/bosses/boss-order`, `/guides/combat/best-weapons`, `/guides/combat/weapons-and-shadow-armaments`, `/guides/guide/how-long-to-beat`, and the plan's “link back to the official-facts home” `/docs/official-sources` (ZH uses the `/zh/…` prefixed forms, which the locale-prefix rule in `validate:site` accepts). The `/docs/official-sources` target is not in the validator's allow-list. |
| Own title and meta description, unique | PASS | EN title `How Long Is Phantom Blade Zero? Main Story, Acts, and 100%` (59 chars), EN description keyword-led and distinct from the ZH one (`影之刃零通关要多久：主线、章节与全收集时长`). Both are unique per locale. SEO nit (non-blocking): the EN description is ~235 characters, so search results will truncate it; ~150-160 characters would render a complete snippet. |
| Reachable from navigation or an existing guide page | PASS for navigation / R2 for the validator rule | The page lives at `content/guides/guide/…`, so `getAllGuides()` (`src/config/guides-content.ts`) lists it on `/guides` and on the `/guides/guide` category listing; no `src/config/guides.ts` registration is needed. `src/app/sitemap.ts` derives guide URLs from the same `getAllGuides()` call, so `/guides/guide/how-long-is-phantom-blade-zero` (and the `/zh` alternate) enter `sitemap.xml` automatically with `lastModified` `2026-12-09`. Separate from reachability, `validate:site` additionally requires a contextual inbound link from another guide body — see R2. |
| No paywall markup | PASS | Neither file contains component imports, `<Paywall>`-style markup, “subscribe”, “premium” or any gated-block pattern; the full article body is plain MDX text, and FAQ content is exposed in frontmatter for the FAQPage JSON-LD. The Change's “paywall moment: none” holds. |
| Task acceptance: gate passes | PENDING gate run — see R1/R2 | The two findings below are predicted failures of `pnpm validate:site`, which is step 4 of `quality:gate`. |

---

## 2. Gate findings

### R1 — `/docs/official-sources` is not a route `validate:site` accepts (blocking)

`scripts/validate-site.ts` checks every in-body markdown link of every file
under `content/guides/` against a hardcoded `knownRoutes` set:

```ts
check(
  knownRoutes.has(route),
  `${relative} links to an unknown route: ${href}`
);
```

`knownRoutes` is built from `'/'`, `'/guides'`, `'/about'`, `'/contact'`,
`'/faq'`, `'/database'`, the legal/support slugs, the guide category routes and
the published guide hrefs — it has no `/docs*` entry. The EN page links
`[sources and editorial method](/docs/official-sources)` and the ZH page links
`[来源与编辑方法](/zh/docs/official-sources)`, so the predicted output is:

```text
SITE_VALIDATE_ERROR guide/how-long-is-phantom-blade-zero.mdx links to an unknown route: /docs/official-sources
SITE_VALIDATE_ERROR guide/how-long-is-phantom-blade-zero.zh.mdx links to an unknown route: /docs/official-sources
SITE_VALIDATE_DONE status=failed checks=… errors=2
```

The content side is correct: the page exists and `next.config.mjs` already
permanently redirects `/docs/example-doc` → `/docs/official-sources` and
`/zh/docs/example-doc` → `/zh/docs/official-sources`, confirming it is a live
route. The stale side is the validator's allow-list.

**Fix (outside this review's writable claim, in `scripts/validate-site.ts`):**
add `'/docs/official-sources'` to the `knownRoutes` literal (next to
`'/database'`). Do **not** drop the link instead — the Change plan explicitly
requires “a link back to the official-facts home”.

### R2 — contextual inbound link requirement (blocking unless already present)

`validate:site` seeds a zero counter for *every* published guide and fails any
guide that no other guide body links to:

```ts
new Map(defaultGuides.map((guide) => [guide.href, 0]))
…
check(count > 0, `${locale} guide has no contextual inbound link: ${route}`);
```

The link scanner reads only markdown links (`](…)`) in bodies — the new page's
`relatedGuides` frontmatter does not count, and self-links are excluded. In the
reviewed snapshot nothing links *to* `/guides/guide/how-long-is-phantom-blade-zero`
from another guide. If integration commit `b412597e59cd` (“1 file, 1 edit”)
already added that link, this item passes; otherwise the predicted output is:

```text
SITE_VALIDATE_ERROR en guide has no contextual inbound link: /guides/guide/how-long-is-phantom-blade-zero
SITE_VALIDATE_ERROR zh guide has no contextual inbound link: /guides/guide/how-long-is-phantom-blade-zero
```

(One counter map per locale: the EN map counts links from EN guide files, the ZH
map counts links from ZH files, so both locales need their own inbound line.)

**Fix (outside this review's writable claim):** add one contextual sentence with
a markdown link from an existing guide, e.g. in
`content/guides/guide/how-long-to-beat.mdx`:

> For an act-by-act breakdown of that range, see
> [how long Phantom Blade Zero takes](/guides/guide/how-long-is-phantom-blade-zero).

and the ZH twin in `content/guides/guide/how-long-to-beat.zh.mdx`:

> 分幕拆分与结局时长见[影之刃零通关要多久](/zh/guides/guide/how-long-is-phantom-blade-zero)。

That also supplies the “reachable from an existing guide page” entry point the
Change acceptance mentions, independent of the hub listing.

### R3 — active-locale sibling matrix (verify, low risk)

`validate:site` asserts a `<slug>.<locale>.mdx` sibling for every active locale
other than the default (`… guide falls back to English: …`). The EN/ZH pair is
present, which matches the `content/guides` convention documented at the top of
`src/config/guides-content.ts` (“Dropping the pair `…mdx` + `….zh.mdx` is the
whole registration step”). If the run's `locales` list is wider than `en`/`zh`
(the international section uses separate `content/localized-*` trees for
de/es/pt/ru, so it should not be), the gate will name the missing locale
explicitly and the fix is a sibling file, not a config change. Confirm from the
gate log; no action expected.

### R4 — Prettier (low risk)

`pnpm quality:gate` starts with `prettier --check .`. The two MDX files contain
long table rows and a mixed EN/ZH opening line; if the integration commits were
ever written unformatted, the first gate step fails before any validator runs.
Fix is mechanical (`pnpm format`, then commit) and does not change rendered
output.

### R5 — dependency routes must exist

The page's links only resolve if `content/guides/bosses/boss-order.mdx`,
`content/guides/combat/best-weapons.mdx`,
`content/guides/combat/weapons-and-shadow-armaments.mdx` and
`content/guides/guide/how-long-to-beat.mdx` exist in both locales. The Change
plan states they are pre-existing guides; a missing one would surface as
`links to an unknown route: /guides/…` in the same validator step as R1. Those
files are outside this review's readable globs and were not inspected directly,
so the gate log is the evidence for this item.

---

## 3. Verified pass items (evidence collected)

- **Keyword targeting.** H1/title and the opening paragraph carry “How Long Is
  Phantom Blade Zero” plus the search variants (`Phantom Blade Zero length`,
  `how many hours to beat Phantom Blade Zero`, `影之刃零 时长`).
- **Sourcing.** Four named sources in `## The numbers and where they come from`:
  HowLongToBeat (main story ≈23 h, completionist ≈31.5 h), director Soulframe
  Liang's January 2025 pre-release estimate (20-30 h story / 25-30 h full
  playthrough), PowerPyx trophy roadmap (30-40 h incl. true ending). The
  per-chapter split is explicitly labelled an editorial grouping over the
  published region order, not official chapter numbering — no unsourced
  precision is claimed.
- **Conversion path.** Answer block → `/guides/bosses/boss-order`; the “build and
  weapon familiarity” bullet → `/guides/combat/best-weapons` and
  `/guides/combat/weapons-and-shadow-armaments`; closing block → the original
  `/guides/guide/how-long-to-beat` table and the boss order.
- **Dates.** Frontmatter `date: '2026-12-09'`, `lastModified: '2026-12-09'`,
  badge `Sourced summary · figures reviewed 2026-11-25`, and the body repeats
  `Sources checked: **2026-11-25**. Published: **2026-12-09**.` — consistent
  with the ZH file.
- **Discovery plumbing.** No edits needed in `src/config/guides.ts`,
  `src/config/guides-content.ts` or `src/app/sitemap.ts`: guides are
  filesystem-discovered, so the hub, the category listing, `generateStaticParams`
  and the sitemap pick the pair up on the next build.
- **No paywall.** Confirmed by reading both files end to end (see §1).

---

## 4. How to reproduce and what to record

```bash
pnpm install
pnpm quality:gate            # format:check → lint → typecheck → validate:site → build
# inspect:
#   .next/server/app/guides/guide/how-long-is-phantom-blade-zero.html (or the RSC payload)
#   /sitemap.xml contains /guides/guide/how-long-is-phantom-blade-zero and its /zh alternate
```

Record in the gate log: the `SITE_VALIDATE_DONE status=… checks=… errors=…`
line, the `next build` route table entry for the new page, and the sitemap
excerpt. If R1/R2 fire, close them in the implementation tasks (paths
`scripts/validate-site.ts` and the `how-long-to-beat` guide pair) and re-run the
gate before merge.

---

## 5. Verdict

The Change's content acceptance is met by the source: answer-first sourced
opening with dates, all required sections, per-act breakdown, ending and FAQ
coverage, internal guide links, unique title/description per locale, no paywall
markup, and automatic hub/sitemap discovery. The gate itself is **not yet
confirmed green**: R1 (`/docs/official-sources` missing from `knownRoutes`) is a
predicted, high-confidence `validate:site` failure, and R2 (contextual inbound
link to the new guide) is a second one unless the integration edit already
added it. Both fixes live outside this review's writable claim and are spelled
out above for the implementation tasks.
