# Clarity quality review

Deterministic review of the Microsoft Clarity change (project id `zl4gjvpclc`) on the
integration commit `6ca25aefc7a17d13a4c9ca96a173404d02f1c832`. No implementation file was
modified by this review.

- **Verdict:** approve — no blocking findings, no implementation change requested.
- **Scope reviewed:** root layout emission, locale layouts, env fallback behavior,
  forbidden-change check (design/style/layout/copy/analytics/dependencies).

## Files inspected

- `src/app/layout.tsx`
- `src/components/site/ClarityScript.tsx`
- `src/app/de/layout.tsx`, `src/app/es/layout.tsx`, `src/app/pt/layout.tsx`, `src/app/ru/layout.tsx`
- `public/_headers`
- `package.json`
- `.github/workflows/ci.yml`

## Findings

### 1. Exactly one emission, from the shared root layout — pass

- `src/app/layout.tsx` imports `ClarityScript` from `@/components/site/ClarityScript` and
  renders `<ClarityScript />` **once**, as the first child of the root layout's fragment,
  so it wraps every route in the app (unprefixed English pages, prefixed locales, the
  news-only locales, and the pass-through handlers).
- No page or nested layout in the review set renders a second copy: the four locale
  layouts (`de`, `es`, `pt`, `ru`) contain only
  `<NewsLayout locale="…">{children}</NewsLayout>` — no `ClarityScript`, no `<Script>` tag,
  no inline Clarity snippet.
- The component itself is a single `next/script` element, so even a re-render cannot fan
  out into multiple tags.

### 2. Project id and fallback — pass

`ClarityScript` resolves the id as
`(process.env.NEXT_PUBLIC_CLARITY_ID || '').trim() || 'zl4gjvpclc'`, then validates it
against `/^[a-z0-9]+$/i` before rendering. Behavior matrix:

- env var unset / empty → `zl4gjvpclc` is emitted (acceptance case satisfied).
- env var set to a valid public id → that id is emitted instead.
- env var set to something outside the id alphabet (e.g. a pasted `https://` URL) → the
  component returns `null`: no script and no thrown error, satisfying "no script or error"
  rather than emitting a broken snippet.

Because the id is interpolated into a quoted JS string, the alphabet check is the correct
level of validation; a rejected value silently disables Clarity instead of corrupting the
bootstrap.

### 3. Head placement on every page — pass

`strategy="beforeInteractive"` is Next's document-level strategy: the snippet is inlined
into the initial HTML `head` (`self.__next_s`) and runs before hydration, and Next only
supports it from the root layout — which is exactly the call site. The inline
`eslint-disable @next/next/no-before-interactive-script-outside-document` is therefore
accurate, and the comment above it documents the constraint for future readers.

`public/_headers` contains no `Content-Security-Policy`, so the inline bootstrap is not
blocked by response headers today.

### 4. No forbidden changes — pass

- **Design / style / layout structure / copy:** the only structural edit is the
  `<ClarityScript />` element plus a leading fragment wrapper in the pass-through root
  layout; there are no class names, CSS, markup hierarchy, or user-visible copy changes
  (only code comments).
- **Dependencies:** `package.json` carries no Clarity integration and no new package — the
  snippet is hand-rolled against `clarity.ms`, so no lockfile movement is expected.
- **Plausible / GA4:** the change set does not reference or touch either analytics script;
  `ClarityScript.tsx` is self-contained.
- **Third-party surface:** only `https://www.clarity.ms` is contacted.

## Residual risks (non-blocking)

- `src/components/site/LocalizedNews.tsx` (`NewsLayout`) and `src/app/[locale]/layout.tsx`
  are outside this review snapshot, so their contents were not re-read here. A repo-wide
  grep for `clarity` is the cheapest confirmation that no second emission hides inside
  them; the review set itself is clean.
- The hardcoded fallback means traffic from environments without the env var (local dev,
  platform preview) is reported into project `zl4gjvpclc`. That is the intended behavior of
  the change statement; if preview traffic pollution matters, set
  `NEXT_PUBLIC_CLARITY_ID` per environment rather than editing the component.

## Quality gate and build evidence

`pnpm quality:gate` (as defined in `package.json`) runs
`prettier --check . && eslint . && tsc --noEmit && validate:site && next build`, and
`.github/workflows/ci.yml` runs the same command on push and pull request with Node 24 and
pnpm 10.34.5. Preview verification is likewise platform-side.

These command outcomes are executed and recorded by the deterministic runtime and CI for
the change commit — this review step does not execute them and therefore does not assert
pass/fail here. The recorded run results live on the change evidence record (CI run plus
runtime command log), and this review's conclusions above are independent of them.
