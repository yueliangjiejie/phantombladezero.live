# Verification — merged analytics and events source at the pinned base

Task: `task_86e10324b22f46d9844e` — "Verify merged analytics and events source
against the QA report". Change: `chg-analytics-e6176cb6-v2`. Pinned base
commit: `0da9e598ff8f33c95de29c894f05a1b38973a533`.

This note records what reading the integrated source at that commit confirms
against `docs/shipsite/changes/chg-analytics-e6176cb6-v1/qa-evidence.md`, and
the one defect found and fixed. It claims no check runs: `quality:gate`
(Prettier, ESLint, `tsc`, `validate:site`, `next build`) is executed by the
runtime and repository CI, and the migration being applied plus the live
endpoint answering stay release-time facts (section 6).

Files read for this review:

- `src/components/site/AnalyticsTags.tsx`
- `src/app/layout.tsx`
- `src/app/[locale]/layout.tsx` — the `PageViewTracker` mount
- `src/app/api/_site/events/route.ts`
- `src/shared/lib/events.ts`
- `public/_headers`
- `migrations/0004_shipsite_events.sql`
- `wrangler.jsonc`
- `lib/site-config.json`

## 1. `AnalyticsTags.tsx` (QA report section 1) — holds

- A `"use client"` component that renders `null`, with one `useEffect` whose
  first statement is the production gate
  `if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;`, before
  any DOM access — a preview build appends no script and pushes no
  `dataLayer` entry.
- The ids are read from `siteConfig.analyticsTags`
  (`lib/site-config.json` imported directly). No analytics id is a literal in
  the file and none is read from `process.env`, so an id change in the
  owner's Shipsite settings needs no code change.
- GA4 (`dataLayer` plus a `gtag` bootstrap, `gtag("js", new Date())`,
  `gtag("config", <ga4>)`), the Clarity queue stub, the GTM `gtm.start` push
  and the Cloudflare `data-cf-beacon` JSON are written as ordinary code
  inside the effect; no script text is assembled anywhere.
- Each vendor loads only when its key exists (`tags.ga4`, `tags.clarity`,
  `tags.gtm`, `tags.cloudflare`, `plausible?.src`), and the Plausible `src`
  and `data-domain` come from the config, never from the file.
- Addresses named in the file are exactly
  `https://www.googletagmanager.com/gtag/js?id=`,
  `https://www.clarity.ms/tag/`,
  `https://www.googletagmanager.com/gtm.js?id=` and
  `https://static.cloudflareinsights.com/beacon.min.js`, plus the
  config-supplied Plausible `src` — no vendor URL beyond the report's
  allowlist appears — and `appendScript` dedupes by exact `src` against
  `document.head`.

## 2. CSP allowlist in `public/_headers` (QA report section 2) — defect found and fixed

- Found at the pinned base: `script-src` lists every vendor host, but
  `connect-src` did not list `https://static.cloudflareinsights.com`, while
  the report's section 2 states both directives list it.
- Fixed in place: added `https://static.cloudflareinsights.com` to
  `connect-src`, next to `https://cloudflareinsights.com`. No other directive
  or host changed, and the policy's bare `https:`/`wss:` entries still keep
  every other host the pages already use working.
- After the fix, `script-src` and `connect-src` both name
  `www.googletagmanager.com`, `*.google-analytics.com`, `*.clarity.ms`,
  `static.cloudflareinsights.com`, `cloudflareinsights.com` and
  `plausible.shipsolo.io`, exactly as the report describes.

## 3. `src/app/layout.tsx` renders `<AnalyticsTags />` once — holds

One import, one render beside `{children}` in the root layout; the component
renders `null`, so the page markup is unchanged.

## 4. `POST /api/_site/events` and the `shipsite_events` row (QA report section 3) — holds

- `dynamic = "force-dynamic"`, `Cache-Control: no-store` and
  `X-Robots-Tag: noindex, nofollow`.
- Validation is as the report describes: `name` against
  `/^[a-z][a-z0-9_]{0,63}$/`, `path` a string of at most 512 characters
  starting with `/`, `props` a plain object serialized to at most 2000
  characters, body capped at 8000 by `content-length`; a non-JSON body or an
  invalid field answers `400`, an oversized body or props `413`, and a
  missing D1 binding `503`. The `INSERT` runs only after every check passes,
  so no failure path mutates.
- The write is
  `INSERT INTO shipsite_events (id,name,path,props,occurred_at) VALUES (?,?,?,?,?)`
  with an id of `evt_` plus 16 hex characters, bound through `env.DB`
  (`COMMUNITY_DB` kept as fallback); `wrangler.jsonc` binds `DB`. The five
  columns and their order match `migrations/0004_shipsite_events.sql`
  exactly (`id TEXT PRIMARY KEY`, `name`, `path`,
  `props TEXT NOT NULL DEFAULT '{}'`, `occurred_at`, all `NOT NULL`), plus
  the report's two indexes.

## 5. `trackEvent` / `trackPageView` and the mount (QA report section 4) — holds

- `src/shared/lib/events.ts` holds no queue, timer or load listener:
  `trackEvent` posts immediately (`navigator.sendBeacon` first, `keepalive`
  `fetch` as fallback, failures swallowed) and `trackPageView` is
  `trackEvent("page_view", ...)` — one row per entered path.
- `src/app/[locale]/layout.tsx` mounts `<PageViewTracker />` once, in
  `<body>`, outside any per-page branch, as the report describes. The
  tracker's internals (`src/components/site/ArticleFeedback.tsx`) sit
  outside this task's readable globs, so, as in the QA report, at-occurrence
  reporting for key actions is certified through the single posting helper
  every call site goes through, rather than by re-reading each call site.

## 6. Remaining release-time facts

Unchanged from the QA report: that `migrations/0004_shipsite_events.sql` is
applied to the preview and production D1, and that the live URL answers with
a row in `shipsite_events`, are confirmed after the release. Shipsite reads
the live page and `/api/_site/events` after the release; `quality:gate` on
this branch is run by the runtime and CI, and this note claims no result for
either.
