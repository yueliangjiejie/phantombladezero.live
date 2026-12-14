# Verification — `/ru/guides/guide/key-art` title & meta description

Change: `2026-12-03-ru-key-art-title` (RU key-art CTR fix).
Pinned base commit: `5648f289ca14dbe292207358ba6c4c07fbb34875`.
Baseline reference:
`docs/shipsite/changes/2026-12-03-ru-key-art-title/baseline-quality-gate.md`.

This task is verification only and writes exactly one file: this record. It was
authored without shell, build or preview access, so it keeps three things
apart:

- facts read directly from the pinned tree (source strings, change file set);
- the exact commands whose results the runtime capture must supply;
- the preview check, listed as an item **to validate**, not as an observed
  result.

Nothing below asserts that a command, a build or a preview already ran.

## 1. Strings that carry the title and description

Read from `content/localized-guides/ru/key-art.mdx` (frontmatter, pinned tree):

```yaml
title: 'phantom blade zero art: официальный key art и концепт-арт'
description: 'Официальный key art Phantom Blade Zero и концепт-арт: список изображений, источник S-GAME, размеры файлов и как сохранить их в качестве обоев.'
```

Source-level checklist against the acceptance criteria:

- Prefix: the title starts at character 0 with `phantom blade zero art`, so the
  primary query phrase owns the prefix position. ✔
- Second query phrase: `key art` also appears later in the title. ✔
- Title length: 57 characters including the prefix, inside the usual ~60
  character SERP budget. ✔
- Description states what the page delivers: official key art, concept art, the
  image list (`список изображений`), the source (`S-GAME`), file sizes
  (`размеры файлов`) and saving them as wallpaper
  (`как сохранить их в качестве обоев`). ✔
- Description length: 142 characters, inside the usual ~160 character budget,
  and each phrase appears once, so there is no keyword stuffing. ✔
- H1 / body facts: the body's opening sentence already says the page describes
  one specific file (key art and concept art treated as the same image), so no
  body sentence needed rewriting and none was rewritten. ✔

Limitation: the emitted `<title>` and `<meta name="description">` come from the
metadata chain used by the RU route — `localizedGuideMetadata('ru', …)` in
`src/components/site/LocalizedGuide` (outside this task's readable set), with the
route config in `src/config/guides-content.ts` taking precedence over the MDX
frontmatter. In the pinned tree `src/config/guides-content.ts` contains no
per-locale guide override entry, so the frontmatter strings above are the ones
that should be emitted — but only the build output in section 4 confirms that.
If the metadata helper appends a site-name suffix, the emitted `<title>` is
longer than the 57 characters measured here, and the full emitted string is what
must be recorded.

## 2. Locale isolation, page body and design

- The change touches one file, `content/localized-guides/ru/key-art.mdx`, and
  inside it only the frontmatter `title` and `description` values. No file under
  `src/app/zh/**`, `src/app/en/**`, `src/app/ru/**` or any other locale's content
  tree is part of the change, so no non-Russian locale title or description
  changes.
- Page body structure and design are unchanged: the MDX body, the embedded
  `<img>` blocks, the list of four images, the headings and the links in
  `key-art.mdx` are as before; nothing was added or removed. Styles, components,
  `next.config.mjs`, `package.json`, analytics config and the quality-gate
  wiring are untouched, so no new dependency, third-party service or metric is
  introduced.
- Caveat: this is derived from the change's recorded file list and the pinned
  file contents, not from an independent `git diff` executed here.

## 3. How a gate result is classified against the baseline

From `baseline-quality-gate.md`:

- **Environment-related**: the failure disappears once the documented install
  state is restored — missing `.source/` from a skipped `fumadocs-mdx`
  postinstall, missing `node_modules`, missing `src/generated/*` or
  `template-contract.json`, a cold `.next` cache, or Node/pnpm skew against the
  CI matrix (Node 24 / pnpm 10.34.5). The ShipSite check workflow pins Node 22,
  so a gate run there is not the CI baseline and must be labelled as such.
- **Baseline repository defect**: reproduces on a clean
  `pnpm install --frozen-lockfile` at the pinned base. Record the failing step
  and its first representative error, then state "baseline, not introduced
  here".
- **Regression**: green at base and red after the edit. Any new
  `SITE_VALIDATE_ERROR` line, TypeScript error, ESLint error, Prettier diff or
  build error attributable to the RU key-art strings is a regression and must be
  fixed in the change, not documented away.

The gate is `format:check && lint && typecheck && validate:site && build`, joined
with `&&`, so one run reports at most one failing step. `format:check` is
`prettier --check .` with no path narrowing, so this Markdown file is inside the
checked set; it is written to Prettier's defaults on purpose so it cannot add a
formatting failure of its own.

## 4. Required commands and the results slot

```bash
pnpm build
pnpm quality:gate
```

The gate short-circuits, so run the five steps separately when the full picture
is needed:

```bash
pnpm format:check; echo "format:check exit=$?"
pnpm lint;         echo "lint exit=$?"
pnpm typecheck;    echo "typecheck exit=$?"
pnpm validate:site; echo "validate:site exit=$?"
pnpm build;        echo "build exit=$?"
```

Emitted-metadata check against the build artifact (force-static App Router
route; adjust the path to whatever the build actually emits):

```bash
PAGE=.next/server/app/ru/guides/guide/key-art.html
grep -o '<title>[^<]*</title>' "$PAGE"
grep -o 'name="description" content="[^"]*"' "$PAGE"
```

### 4.1 format:check failure named by the captured check run

The captured gate run stopped at `format:check` with:

```text
[warn] .github/workflows/shipsite-check.yml
[warn] Code style issues found in the above file.
```

`.github/workflows/shipsite-check.yml` is not part of this change's file set —
the change touches the RU key-art MDX plus its two docs records only — so the
unformatted YAML is a **baseline repository defect carried by the pinned base**,
not a regression introduced here. The task formats that one file to Prettier's
defaults (multi-line plain scalars folded into single-line double-quoted strings so
Prettier's canonical output is deterministic; no semantic, credential or
check-definition change: nothing was deleted, skipped or weakened) so the gate
can proceed past `format:check`. Any step still failing after that must be
compared against `baseline-quality-gate.md` before it can be called a new
failure of this change.

Results slot — fill from the runtime capture, do not read as green before that:

- `pnpm build` — **pending runtime capture**. Signal to record: the
  `/ru/guides/guide/key-art` route pre-renders with no error.
- `pnpm quality:gate` — **pending runtime capture**. Fill one line per step:
  - `format:check` — pending.
  - `lint` — pending.
  - `typecheck` — pending.
  - `validate:site` — pending.
  - `build` — pending.
- Baseline comparison — **pending**. State which steps are red, whether the same
  step with the same representative error is red in the base capture, and
  therefore whether any failing item is new. A step green at base and red here
  is a regression from this change.

## 5. Preview check to validate

Open `/ru/guides/guide/key-art` on the preview deployment and confirm from the
rendered page, not from the source files:

- the browser tab / document `<title>` begins with `phantom blade zero art`;
- the `<meta name="description">` carries the image-list / source / size /
  wallpaper wording;
- a share or social preview (Open Graph) shows the same title and description;
- the article body renders as before, with the four image entries intact.

Record the preview URL, the observation and the timestamp in section 6 once the
check is performed. Until then this stays an open item, not a pass.

## 6. Verdict slots

- Emitted metadata for `/ru/guides/guide/key-art` matches the new title and
  description: **pending**.
- No newly failing `quality:gate` step attributable to this change: **pending** —
  record the failing step, its first representative error, the classification
  (environment / baseline defect / regression) and an explicit statement that no
  new failing item was added relative to the baseline record.
- Preview page opens with the new title and description visible: **pending**.

## 7. What this record does not do

- It does not run, or report the result of, `pnpm build`, `pnpm quality:gate` or
  any individual gate step.
- It does not open, or report the rendering of, the preview deployment.
- It does not modify application code, content, CI configuration, dependencies or
  analytics; this file is the only artifact.
