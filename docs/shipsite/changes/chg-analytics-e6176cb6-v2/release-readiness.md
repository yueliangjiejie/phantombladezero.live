# Release readiness — D1 migration 0004 and POST /api/_site/events

Change: `chg-analytics-e6176cb6-v2` (analytics tags + the site event record;
source review in [`../chg-analytics-e6176cb6-v1/qa-evidence.md`](../chg-analytics-e6176cb6-v1/qa-evidence.md)).
This note records the release-time facts source alone cannot assert, and the
one pipeline step this task added. Pinned base:
`0da9e598ff8f33c95de29c894f05a1b38973a533`.

## 1. How migration 0004 reaches preview and production D1

Read before adding the step: `scripts/postdeploy-smoke.mjs`,
`scripts/preflight-deploy.mjs`, `package.json`, `.github/workflows/deploy.yml`,
`wrangler.jsonc`, `migrations/0004_shipsite_events.sql`.

- Finding: nothing in the existing pipeline applied D1 migrations. `pnpm
  cf:deploy` (package.json) runs `scripts/preflight-deploy.mjs` →
  `opennextjs-cloudflare build` → `opennextjs-cloudflare deploy`; preflight
  only checks git state, and the workflow only deployed, probed, and rolled
  back. Without a step, `shipsite_events` would not exist in the remote D1 and
  every POST would answer 503 ("Events are not configured").
- Production (the release path): a new step in `.github/workflows/deploy.yml`,
  between "Deploy to Cloudflare" and the smoke probe, on every push to `main`:

  ```sh
  npx wrangler d1 migrations apply pbz-wiki-community --remote --config wrangler.jsonc
  ```

  with `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` from the workflow's
  existing secrets. Wrangler records applied migrations in the database's
  `d1_migrations` table, so the step is deterministic and idempotent: it
  applies only unapplied files from the default `migrations/` directory. 0004
  is the migration this change ships; if earlier migrations turn out to be
  missing remotely, they are applied once, in filename order — which is the
  correct repair, not a re-run. If the step fails, the job stops before the
  smoke probe and the existing rollback logic still sees a red run.
- Preview: `pnpm cf:preview` runs workerd locally, so its D1 is the local
  sqlite under `.wrangler/state`. Apply the same migration there once before
  previewing:

  ```sh
  npx wrangler d1 migrations apply pbz-wiki-community --local --config wrangler.jsonc
  ```

- Binding: `wrangler.jsonc` binds the database as `DB` (per the read plan's
  "Events" contract); both commands target the same `pbz-wiki-community`
  database the binding names. This task changed no binding, database id, or
  migration file.

## 2. POST /api/_site/events is reachable through the deployed Worker

- `wrangler.jsonc` serves the apex via a Workers custom domain
  (`{ "pattern": "phantombladezero.live", "custom_domain": true }`) with no
  path restriction, so the Worker answers every path on the domain, `/api/*`
  included.
- Workers Assets only shadow requests that match a file in
  `.open-next/assets`; nothing is published under `/api`, so
  `/api/_site/events` falls through to the Worker. `html_handling: "none"`
  only changes how `.html` files are served and cannot affect this path, and
  no `only` / `not` / `exclude` asset rule exists in the config.
- `src/app/api/_site/events/route.ts` exports `POST` with
  `dynamic = "force-dynamic"`, so the OpenNext worker keeps the route dynamic
  and never serves a prerendered or cached answer for it.
- Verified after every deploy: the smoke probe in
  `scripts/postdeploy-smoke.mjs` now POSTs `{}` to `/api/_site/events` and
  requires HTTP 400. 400 is exactly what the route returns for an empty body
  before writing anything, so the probe proves the Worker (not a 404 page —
  the live site's previous answer) owns the path without inserting a row. The
  live 202 and a row in `shipsite_events` are checked by Shipsite after the
  release.

## 3. What this task changed

- `.github/workflows/deploy.yml` — added the D1 migration step.
- `scripts/postdeploy-smoke.mjs` — added the events-endpoint probe (checks
  may now carry `method`/`body`).
- This note. No change to `wrangler.jsonc`,
  `migrations/0004_shipsite_events.sql`, or
  `src/app/api/_site/events/route.ts`.
