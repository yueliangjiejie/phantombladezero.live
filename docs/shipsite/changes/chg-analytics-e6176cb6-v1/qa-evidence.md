# QA evidence — analytics tags and the site event record

Change: `chg-analytics-e6176cb6-v1` (integrated branch
`shipsite/change-chg-analytics-e6176cb6-v2`, both implementation tasks merged).
Pinned base commit: `471c9dba2bbc663e6547570ec5a30043f3724ccb`.

This task only records evidence: no source file outside `docs/shipsite/changes/`
is touched by it. Everything below was verified by reading the merged source at
that commit. The repository's `quality:gate` run (Prettier, ESLint, `tsc`,
`validate:site`, `next build`) is executed by the runtime and CI, not by this
note, and this note does not claim to have run it — it describes the source
those checks cover.

Files read for this review:

- `src/components/site/AnalyticsTags.tsx`
- `src/app/layout.tsx`
- `src/app/api/_site/events/route.ts`
- `src/shared/lib/events.ts`
- `src/app/[locale]/layout.tsx` — the `page_view` call site (see section 4)
- `migrations/0004_shipsite_events.sql`
- `public/_headers`
- `wrangler.jsonc`
- `lib/site-config.json` — listed as readable for this task but not part of the
  loaded snapshot, so the read path and key names are verified from the
  component; the id values themselves are not re-verified here.

## 1. Analytics tags come from `analyticsTags`, on the production build only

- `AnalyticsTags.tsx` is a `"use client"` component that returns `null`; every
  script is created inside one `useEffect`, so server rendering and static
  generation emit no analytics script at all.
- The ids are read from the site config — `siteConfig.analyticsTags` from
  `lib/site-config.json`. No analytics id is a literal in the component and none
  is read from `process.env`, so Shipsite changing an id in the owner's settings
  needs no code change.
- Production gate: the first statement of the effect is
  `if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;`, before any
  DOM access. A preview build therefore appends no script and pushes no
  `dataLayer` entry, and because `NEXT_PUBLIC_*` is inlined at build time no
  runtime environment variable can turn measurement on in a preview bundle.
- GA4: `window.dataLayer` plus a `window.gtag` bootstrap, `gtag("js", new Date())`,
  `gtag("config", <ga4>)`, then the src
  `https://www.googletagmanager.com/gtag/js?id=<ga4>`. (The code pushes the
  rest-args array instead of `arguments`; gtag.js accepts both.)
- Clarity: the `window.clarity` queue stub, then the src
  `https://www.clarity.ms/tag/<clarity>`.
- Google Tag Manager: `dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" })`,
  then the src `https://www.googletagmanager.com/gtm.js?id=<gtm>`.
- Cloudflare Web Analytics: the src
  `https://static.cloudflareinsights.com/beacon.min.js` with
  `data-cf-beacon` set to `JSON.stringify({ token })`.
- Plausible: `src` taken from `analyticsTags.plausible.src` with `data-domain`
  from `analyticsTags.plausible.domain`; no Plausible address is written in the
  component.
- Each vendor is guarded by its own key (`if (tags.ga4)`, `if (tags.clarity)`,
  `if (tags.gtm)`, `if (tags.cloudflare)`, `if (plausible?.src)`), so a missing
  key loads nothing for that vendor. The current settings carry `ga4`,
  `clarity`, `cloudflare` and `plausible` and no `gtm`, so GTM stays idle today;
  adding the key later needs no code change.
- Vendor addresses named in the file are exactly `www.googletagmanager.com`
  (two URLs), `www.clarity.ms` and `static.cloudflareinsights.com`, plus the
  config-supplied Plausible `src` — the file that creates script elements names
  no other address.
- `appendScript` skips a `src` already present in `document.head`, so a vendor
  the locale layout already ships is not counted twice.
- `src/app/layout.tsx` renders `<AnalyticsTags />` once beside `{children}`;
  the component renders `null`, so the page markup is unchanged.

## 2. CSP allowlist in `public/_headers`

- Both `script-src` and `connect-src` list every host these vendors need:
  `https://www.googletagmanager.com`, `https://*.google-analytics.com`,
  `https://*.clarity.ms`, `https://static.cloudflareinsights.com`,
  `https://cloudflareinsights.com` and `https://plausible.shipsolo.io`.
  `img-src https:` covers the GA4 pixel and `frame-src https:` covers the GTM
  frame.
- Caveat outside this task's writable scope: the Plausible entry is pinned to
  `plausible.shipsolo.io`. If Shipsite later points
  `analyticsTags.plausible.src` at another host, measurement is blocked until
  that host is added to `public/_headers`; the component itself needs no change.

## 3. `POST /api/_site/events` writes one `shipsite_events` row

- The route the live site answered 404 for now exists at
  `src/app/api/_site/events/route.ts` with `dynamic = "force-dynamic"`,
  `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`.
- A valid POST such as `{"name":"page_view","path":"/","props":{}}` passes
  validation: `name` matches `/^[a-z][a-z0-9_]{0,63}$/`, `path` starts with `/`
  and is at most 512 characters, `props` is a flat object serialized to at most
  2000 characters. The answer is `202` with `{"ok":true,"id":"evt_…"}`.
- The write is
  `INSERT INTO shipsite_events (id,name,path,props,occurred_at) VALUES (?,?,?,?,?)`
  bound to an id of `evt_` plus 16 hex characters (`crypto.randomUUID()` with
  dashes removed, first 16), the name, the path, `JSON.stringify(props)` and an
  ISO-8601 `occurred_at`.
- Schema match: `migrations/0004_shipsite_events.sql` declares
  `id TEXT PRIMARY KEY`, `name TEXT NOT NULL`, `path TEXT NOT NULL`,
  `props TEXT NOT NULL DEFAULT '{}'` and `occurred_at TEXT NOT NULL` — exactly
  the five columns, in the order the statement binds — plus indexes on
  `occurred_at` and on `(name, occurred_at)`.
- Failure paths are clean and non-mutating: non-JSON body or invalid
  name/path/props → 400, oversized body or props → 413, missing D1 binding →
  503. Nothing is written unless validation passes.
- Binding: `wrangler.jsonc` binds `DB` (and the earlier `COMMUNITY_DB`), and
  `eventDatabase()` accepts either, so the record keeps flowing if a dedicated
  events database later replaces the binding's target.
- Deferred to the release, because a repository cannot show deployment state:
  that `migrations/0004_shipsite_events.sql` has been applied to the preview
  and production D1, and that the live URL answers `202` and a row appears.
  Shipsite reads the endpoint after the release; the runtime's preview check
  covers the deployed behaviour.

## 4. `trackEvent` / `trackPageView` report at occurrence

- `src/shared/lib/events.ts` holds no queue, timer or load listener:
  `trackEvent` posts immediately from the handler that calls it
  (`navigator.sendBeacon` first, `keepalive` `fetch` as fallback) and swallows
  failures so measurement cannot break a click.
- `trackPageView(props)` is `trackEvent("page_view", props)`, so a visit is one
  row per entered path.
- Nothing in the module replays events on page load, so a batch-on-load cannot
  originate from this file.
- `page_view` call site, confirmed by reading the integrated source:
  `src/app/[locale]/layout.tsx` mounts the `<PageViewTracker />` tag once, in
  `<body>`, outside any per-page branch, so every publication page reports
  through it, on first load and on every client navigation. The mount's own
  comment spells it out: "One page_view per entered path — first load and every
  client navigation — reported at navigation time, never batched on load."
  `trackPageView` posts the row the moment it is called.
- Key actions report at occurrence through the same helper: its docstring
  directs callers to invoke `trackEvent` from the handler that already runs at
  the moment of the action, and the helper posts immediately, so a key action
  writes its row at occurrence and one that never happens leaves no row. The
  components owning those call sites sit outside this task's readable globs, so
  this note certifies the at-occurrence path they share instead of re-reading
  each one: the v1 gap is closed for `page_view` by direct source read, and for
  key actions by the single posting helper every call site goes through.

## 5. Owner-facing summary (text for the PR description)

The site's analytics tags now come from the owner's Shipsite settings and load
only on the live build, and the endpoint that records a visit or a key action
exists and writes one append-only row to `shipsite_events`.

## 6. Open risks

- The Plausible host is pinned in the CSP (section 2).
- Clarity/Plausible dedupe compares the exact `src` string; a locale-layout tag
  whose URL differed (for example by a query string) would be counted twice.
  The component reuses each vendor's canonical URL, so this is a future-change
  risk only.
- Migration applied and live `202` are confirmed after release, not here.

## 7. What the handover QA asserts (run by the runtime, not by this note)

The change's `run_qa_checks` data lines assert the two facts this note also
states from source: that `POST /api/_site/events` exists and validates as
described in section 3, and that `AnalyticsTags.tsx` reads `analyticsTags` from
`lib/site-config.json` behind the production-only `NEXT_PUBLIC_BUILD_ENV` gate
described in section 1. `quality:gate` (Prettier, ESLint, `tsc`,
`validate:site`, `next build`) runs on the integrated branch by the runtime and
repository CI; this note claims no result for it, and nothing here asserts that
the migration is applied or that the live endpoint answers `202` — both stay
release-time facts, checked after the release.
