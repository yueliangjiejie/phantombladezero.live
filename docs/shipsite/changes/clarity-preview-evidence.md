# Clarity loader: CI and Shipsite preview evidence

Change: load Microsoft Clarity (project `zl4gjvpclc`) once from the shared root
layout so every route carries it.
Pinned base commit: `6ca25aefc7a17d13a4c9ca96a173404d02f1c832`.

Repository CI (`.github/workflows/ci.yml`) and the Shipsite preview are executed by
the platform for the change commit. This artifact states exactly what those runs
must show and holds the fields the runtime records for them. It is deliberately not
a self-reported test or build result.

## Change under verification

- `src/app/layout.tsx` renders `<ClarityScript />` once, before `{children}`, so the
  loader is emitted from the shared root layout rather than pasted into a single
  page; prefixed locales, the news-only locales and the pass-through routes
  (sitemap, robots, `llms.txt`) all descend from it.
- `src/components/site/ClarityScript.tsx` emits the official Clarity bootstrap with
  `strategy="beforeInteractive"`, so the snippet is inlined into the initial HTML
  and runs before hydration. The id comes from `NEXT_PUBLIC_CLARITY_ID` and falls
  back to `zl4gjvpclc`; the component returns `null` when the resolved id fails
  `/^[a-z0-9]+$/i`, so an invalid id produces no script tag and no thrown error.
- Scope held: no design, style, layout-structure or copy change, no Plausible or GA4
  change, no new npm dependency, no per-page snippet, no third-party service other
  than Clarity.

## CI build status

- Workflow: `.github/workflows/ci.yml` (name `Template CI`, job `quality`).
- Triggers: every `push` and `pull_request`, which covers the change commit.
- Steps: `pnpm install --frozen-lockfile`, then `pnpm quality:gate`, i.e. Prettier,
  ESLint, `tsc --noEmit`, `validate:site` and the production `next build`.
- Runtime-recorded status for the change commit:

```text
ci:
  workflow: .github/workflows/ci.yml
  job: quality
  commit: <change commit sha>
  run_url: <actions run url>
  conclusion: <success | failure | cancelled>
  failing_step: <step name, empty when conclusion is success>
  recorded_at: <ISO-8601 timestamp>
```

## Shipsite preview

- Runtime-recorded status for the change commit:

```text
preview:
  provider: shipsite
  commit: <change commit sha>
  url: <preview url>
  status: <opens | does not open>
  http_status_home: <status code for />
  http_status_ru_bosses: <status code for /ru/guides/bosses>
  recorded_at: <ISO-8601 timestamp>
```

## Route inspection

Both routes are ordinary pages of the site and must come back `200` with the loader
in the served HTML. The `beforeInteractive` strategy is what makes the check work on
the raw response: the snippet sits in the initial document, not only in the client
payload.

- `/` — expect `https://www.clarity.ms/tag/` and `zl4gjvpclc` in the HTML.
- `/ru/guides/bosses` — expect the same two strings; this route uses a prefixed
  locale, so it proves the loader reaches a non-default-locale subtree through the
  root layout rather than through a locale page.
- Repo-side corroboration: `scripts/postdeploy-smoke.mjs` already fails a deploy when
  `/` or `/pt/guides/news/patch-1-0302256` lacks the Clarity tag, so the same marker
  is the established signal in this repository.
- Runtime-recorded result:

```text
routes:
  - path: /
    http_status: <status code>
    clarity_script_tag: <present | missing>
    clarity_project_id_zl4gjvpclc: <present | missing>
    placement: <head>
  - path: /ru/guides/bosses
    http_status: <status code>
    clarity_script_tag: <present | missing>
    clarity_project_id_zl4gjvpclc: <present | missing>
    placement: <head>
```

## Console errors

- What this change can produce at most: one failed request for the third-party
  `https://www.clarity.ms/tag/zl4gjvpclc` script when the network blocks
  `clarity.ms`. It creates no hydration mismatch, no React warning and no uncaught
  exception, and it adds no code to any interactive component.
- Every console message on both routes is attributed to either this change or a
  pre-existing cause; anything else is reported as unrelated with its source URL.
- Runtime-recorded result:

```text
console:
  route_home: <none from this change | message + source url>
  route_ru_bosses: <none from this change | message + source url>
  unrelated_pre_existing: <list or none>
```

## Sign-off checklist

- [ ] `Template CI` / `quality` concluded `success` for the change commit.
- [ ] Shipsite preview opens for the change commit and the URL is recorded above.
- [ ] `/` served the Clarity loader with project id `zl4gjvpclc`.
- [ ] `/ru/guides/bosses` served the Clarity loader with project id `zl4gjvpclc`.
- [ ] No console error on either route is caused by this change.
- [ ] Diff review confirms no design, style, layout-structure, copy, Plausible, GA4
      or dependency change rides along.
