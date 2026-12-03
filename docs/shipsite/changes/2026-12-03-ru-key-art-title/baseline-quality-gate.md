# Baseline `pnpm quality:gate` — main @ dc4c94712c7d

Read-only diagnosis recorded **before** the RU key-art title/description edit.
Purpose: establish whether `pnpm quality:gate` already fails on the unmodified
main tree, so the post-edit verdict can separate pre-existing failures from
regressions introduced by the metadata change.

Pinned base SHA: `dc4c94712c7d44cc1893146988b50b03003df58f`

Nothing in this task modifies application code, content, CI configuration or
dependencies. This file is the only artifact.

## What the gate actually runs

From `package.json`:

```text
pnpm quality:gate
  = pnpm format:check    -> prettier --check .
  && pnpm lint           -> eslint .
  && pnpm typecheck      -> tsc --noEmit
  && pnpm validate:site   -> tsx scripts/validate-site.ts
  && pnpm build          -> next build
```

The steps are joined with `&&`, so the shell short-circuits: the first failing
step stops the gate and later steps never run. One gate run therefore reports
at most one failing step. Getting the full picture requires running the five
steps individually, in this order.

## Prerequisites each step inherits from the install step

- `postinstall` is `fumadocs-mdx`, which generates the `.source/` directory.
  `tsconfig.json` maps `@/.source` to `./.source/index.ts` and
  `next.config.mjs` wraps the config in `createMDX()`, so a tree installed
  without the postinstall hook fails `typecheck` and `build` for reasons that
  have nothing to do with the change under review.
- `scripts/validate-site.ts` imports `../src/generated/site-manifest.json` and
  `../template-contract.json` at module load time. If either is missing, the
  script crashes before the first `check()` call and no
  `SITE_VALIDATE_ERROR` lines are emitted at all — a crash is not a validation
  finding.
- `validate-site.ts` also reads, at the pinned tree: `src/config/style/active-theme.css`,
  `src/components/site/active-fonts.ts`, `src/components/site/brand.css`,
  per-theme `tokens.css`, the per-locale `common.json` message files, the
  `content/localized-guides/*`, `content/localized-news/*` and
  `content/translation-drafts/*` trees, and the brand assets listed in
  `src/config/assets.ts`. Any missing file in those sets surfaces as a
  baseline validation error.
- CI (`.github/workflows/ci.yml`) runs Node 24 with pnpm 10.34.5 and
  `pnpm install --frozen-lockfile` before `pnpm quality:gate`. The ShipSite
  check workflow pins Node 22 instead. A gate executed under Node 22 is a
  different environment than the CI baseline and must be labelled as such.

## Execution record

This agent ran no commands: the task was executed read-only with no shell
access, and no `quality:gate` output was captured into this snapshot. The base
result for `dc4c94712c7d` is produced by the change's required check
(`pnpm quality:gate`), which the runtime runs against the pinned tree; the
verdicts below must be filled from that captured output and never asserted
from expectation.

| Step | Base result on `dc4c947` | Failing detail | Classification |
| --- | --- | --- | --- |
| `format:check` | unknown — no captured output | — | — |
| `lint` | unknown — no captured output | — | — |
| `typecheck` | unknown — no captured output | — | — |
| `validate:site` | unknown — no captured output | — | — |
| `build` | unknown — no captured output | — | — |

Overall baseline verdict: **unknown as of this file's creation**, pending the
runtime capture. If the capture shows every step green, the baseline is clean
and any post-edit failure is a regression from the metadata edit. If a step is
red, record the step name, the first representative error line, and the
classification below.

## Classification rules

- **Environment-related**: failure disappears once the documented install
  state is restored — missing `.source/` (postinstall skipped), missing
  `node_modules`, missing `src/generated/*` or `template-contract.json`, a
  cold `.next` cache, Node/pnpm version skew against the CI matrix, or a
  network-dependent step timing out.
- **Baseline repository defect**: the failure reproduces with a clean
  `pnpm install --frozen-lockfile` under Node 24 / pnpm 10.34.5 at `dc4c947`,
  i.e. the pinned main tree itself is red. Record the exact script step and
  the representative error so the change can state "baseline, not introduced
  here" with evidence.
- **Regression**: a step green at `dc4c947` and red after the edit. Any new
  `SITE_VALIDATE_ERROR` line, TypeScript error, ESLint error, Prettier diff or
  build error attributable to the RU key-art title/description is a regression
  and must be fixed in the change rather than documented away.

## Baseline risks visible by static reading of the pinned tree

These are observations from the supplied files, not executed results.

1. **`format:check` covers the whole repository.** The script is
   `prettier --check .` with no path narrowing and no `.prettierignore` in the
   supplied snapshot, so a single unformatted file anywhere on main fails the
   gate before `lint` is reached. Any Markdown this change adds under
   `docs/shipsite/changes/` is therefore inside the checked set. This file is
   written to Prettier's defaults (single blank lines, `-` bullets, fenced code
   blocks, no trailing whitespace) so it does not introduce a new formatting
   failure; if `format:check` is red at base, the offending paths in the report
   will name files unrelated to this change.
2. **Generated-tree dependency.** `.source/` and `src/generated/*` are build
   artifacts, not tracked sources in the readable set. Their absence is the
   most likely environmental cause of a red `typecheck` or `build`.
3. **Environment skew.** `engines` requires Node >= 24 and pnpm >= 10, with
   `packageManager` pinned to pnpm 10.34.5. A gate run on Node 22 (the
   ShipSite workflow default) is not the CI baseline and any failure there must
   be classified as environment-related before being called a repository
   defect.
4. **Strict validation surface.** `validate-site.ts` asserts editorial dates,
   minimum body lengths, localized official source URLs, inbound-link counts
   and route targets across every localized guide, news and utility file. It is
   a broad, content-coupled check: a single missing localized file makes the
   whole step red regardless of this change.

## Separating this change from the baseline

The edit under review only rewrites the `title` and `description` strings for
`/ru/guides/guide/key-art` (route config entry in
`src/config/guides-content.ts` taking precedence over the RU MDX frontmatter).
Its plausible failure surface is narrow and identifiable:

- `validate:site`: the localized key-art file is covered by the `['title',
  'description', 'badge']` non-empty assertions, so a regression would appear
  as a new `published guide translation missing <key>` error naming
  `content/localized-guides/ru/key-art.mdx`.
- `build`: a regression would appear as an error on the `/ru/guides/guide/key-art`
  route or in metadata generation for it.
- `format:check` / `lint` / `typecheck`: only the edited string literals and the
  added Markdown file are in scope; unrelated reports are baseline.

If the post-edit gate fails on the same step with the same representative error
as the recorded base run, it is a baseline failure and the change must state so
and confirm no *new* failure item was added.

## Reproduction commands (for a session that has a shell)

```bash
git checkout dc4c94712c7d44cc1893146988b50b03003df58f
pnpm install --frozen-lockfile
pnpm format:check; echo "format:check exit=$?"
pnpm lint;         echo "lint exit=$?"
pnpm typecheck;    echo "typecheck exit=$?"
pnpm validate:site; echo "validate:site exit=$?"
pnpm build;        echo "build exit=$?"
```

Running each step separately (instead of the `&&`-chained gate) is what makes
the full baseline visible in one pass; the gate itself stops at the first
failure.

## Conclusion

Baseline gate status for `dc4c94712c7d`: **not established by this agent** —
no command was executed here and no output is fabricated. The file supplies the
step decomposition, the prerequisite map, and the classification rules so the
runtime-captured `pnpm quality:gate` result can be recorded against the base SHA
and compared, step by step, with the post-edit run. No application, content, CI
or dependency file was modified by this task.
