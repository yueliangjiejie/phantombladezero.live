# Verification record — Growth 2026-12-04 CTR fix

Task: `task_2167dd0e7b8a4d2c9006` — verify quality gate and rendered metadata.

Change: rewrite the title tag and meta description for `/support` and `/guides/guide/key-art` (English) so each carries its query words and a concrete, clickable promise. Search Console, last 28 days at the time of the change: `/support` position 3 for `phantom blade zero` (45 impressions, 0 clicks); `/guides/guide/key-art` position 3 for `phantom blade zero key art` (29 impressions, 1 click). No new pages, no layout, no body-copy or internal-link changes, other locales untouched.

Integration context: change branch `shipsite/change-chg-9e91fd7daca7487e81cc-v1`. Two implementation task branches were integrated into it — commits `b4042e2953a8` and `1afebc442a22`, each recorded at commit time as one changed file with two text edits — at integration commits `0e6bf6426554` and `cc090b9fbc88`. This record was produced from the repository snapshot at pinned base `cc090b9fbc88`.

## What this record is

Static, source-level verification performed by the quality agent from the repository snapshot, plus the executable procedure and expected results for the checks the runtime/CI runs. `quality:gate` is a required check that the runtime or repository CI executes and records; nothing in this file self-reports a pass.

## Surface 1: `/support` (`src/app/[locale]/support/page.tsx`)

New English metadata in `generateMetadata` at base `cc090b9fbc88`:

- Title, passed as `titleAbsolute`: `Phantom Blade Zero Support: Official Help & Patch Notes`
- Description: `Phantom Blade Zero support: the official S-GAME form, patch notes, and step-by-step fixes for crashes, lost saves, refunds, Deluxe rewards, and update crashes.`

Checks against the change intent:

- Query words present: `Phantom Blade Zero` plus the support intent in both title and description.
- Specific promise, not a generic site title: the official S-GAME form, patch notes, and step-by-step fixes for five named issue classes (crashes, lost saves, refunds, Deluxe rewards, post-update crashes), matching the page body's five FAQ categories.
- zh branch, present at base and untouched by this change (per change scope, the two edits to this file are the English metadata strings):
  - zh title: `《影之刃零》客服入口与故障排查`
  - zh description: `《影之刃零》崩溃、存档、退款与豪华版问题的排查入口，附 S-GAME 官方客服表单。本站为独立玩家资料站。`

Pre-existing routing caveat (true before and after this diff): the component has exactly two metadata branches, zh and shared English. Every other published locale route of `/support` (`/de/support`, `/es/support`, `/pt/support`, `/ru/support`, linked from the page's own language nav) renders the shared English branch. This change adds no locale-specific files and does not alter that design.

## Surface 2: `/guides/guide/key-art` (`content/guides/guide/key-art.mdx`)

New frontmatter metadata at base `cc090b9fbc88`:

- Title: `Phantom Blade Zero key art: the official images gallery`
- Description: `See the official Phantom Blade Zero key art and all four official images — combat, world and character shots — with sizes, ratios and credits in one gallery.`

Checks against the change intent:

- Query words present: `Phantom Blade Zero key art` in both title and description.
- Official-images-gallery promise: the title names the official images gallery; the description concretely lists the four official images with sizes, ratios and credits. The body delivers exactly that (four named visuals plus a resolution/ratio table), so the promise is fulfillment-accurate.
- Localized copies are separate files (`content/localized-guides/<locale>/key-art.mdx`, required by `scripts/validate-site.ts`) with their own independent frontmatter. They are outside this change's claimed surfaces and unmodified (patch record: one file, two edits, this English MDX only), so the new English strings cannot render on localized key-art pages.
- Frontmatter stays validator-clean: title, description and badge non-empty; `date: 2026-10-31`, `lastModified: 2026-12-02` (YYYY-MM-DD, lastModified after date).
- Body copy and internal links sit outside the two edited frontmatter strings; link targets present at base (`/guides/guide/game-overview`, `/guides/guide/artbook`, `/guides/combat/weapons-and-shadow-armaments`, `/guides/guide/complete-guide`, `/guides/combat/first-week-combat-guide`, plus the external S-GAME Media Hub) are existing routes and sources already checked by `validate:site`.

## Scope of the diff

Expected branch diff against the change branch's pre-change base — exactly two paths:

- `src/app/[locale]/support/page.tsx` — the English `generateMetadata` title and description strings only.
- `content/guides/guide/key-art.mdx` — the frontmatter title and description only.

No other page's title, description, body copy or internal links change, and no locale files change. Files read for verification only, not part of the change: `src/shared/lib/seo.ts`, `scripts/validate-site.ts`, `package.json`. The authoritative scope check is the runtime/CI `git diff` between the change branch base and HEAD; the per-branch commit records (one file, two edits — twice) are consistent with it.

## Runtime/CI procedure (executed and recorded by the runtime, not self-reported here)

1. `pnpm quality:gate` — the required check. Runs format:check, lint, typecheck, validate:site, build, in that order. Expected: exit 0 and `SITE_VALIDATE_DONE status=ok` from validate:site; both touched files are inside its coverage (guide frontmatter, link and locale-wiring checks; `/support` is a known route).
2. Rendered metadata against the built preview — exact expected strings and the exclusivity matrix are in `metadata-expected-output.md` alongside this file.
3. Normal render — both routes pre-render in the build output and return HTTP 200 in the preview with their full sections (support: quick-jump nav, five-item FAQ, patch-notes section, official-form CTA, official-channels list; key-art: hero image, four visual sections, resolution table). This confirms the change touched metadata only.

## Acceptance mapping

- Build and type checks pass on the branch: delivered by `quality:gate` (typecheck + build), executed and recorded by runtime/CI.
- Preview renders both pages normally with the new titles and descriptions: procedure and exact expected strings in `metadata-expected-output.md`, executed by runtime/CI.
- Diff is limited to the two claimed surfaces; all other pages and locales unchanged: static evidence above; authoritative confirmation via the runtime/CI git diff against the change branch base.

## Caveats

- Snapshot-derived record: the quality agent executed no commands; every check above is specified for the runtime/CI run, not claimed.
- The guide metadata builder for content pages is outside this task's readable scope, so the rendered key-art `<title>` may be the frontmatter title exactly or that title composed with a site-title template; the mechanical check therefore requires the frontmatter title as the leading segment and an exact meta description match.
- The de/es/pt/ru `/support` routes serving the shared English branch is pre-existing component design, unchanged by this diff (see Surface 1); the exclusivity matrix in `metadata-expected-output.md` accounts for it so the exclusivity check does not false-fail.
