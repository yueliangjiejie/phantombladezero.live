# Expected rendered metadata — mechanical checks for the built preview

Strings below are read from the source at pinned base `cc090b9fbc88`. The runtime/CI executes these checks after `pnpm quality:gate`; this file fixes the expected strings and the exclusivity matrix so the verification is mechanical.

## Expected strings

English `/support` (`src/app/[locale]/support/page.tsx`, `generateMetadata`):

- `<title>`: `Phantom Blade Zero Support: Official Help & Patch Notes` — passed as `titleAbsolute`, expect an exact match.
- `meta[name=description]` content: `Phantom Blade Zero support: the official S-GAME form, patch notes, and step-by-step fixes for crashes, lost saves, refunds, Deluxe rewards, and update crashes.`

English `/guides/guide/key-art` (`content/guides/guide/key-art.mdx` frontmatter):

- `<title>`: `Phantom Blade Zero key art: the official images gallery` — exact match if the guide metadata builder uses an absolute title; otherwise this exact text must be the leading segment before any site-title template suffix.
- `meta[name=description]` content: `See the official Phantom Blade Zero key art and all four official images — combat, world and character shots — with sizes, ratios and credits in one gallery.`

zh `/support` (unchanged, must still render):

- `<title>`: `《影之刃零》客服入口与故障排查`
- description: `《影之刃零》崩溃、存档、退款与豪华版问题的排查入口，附 S-GAME 官方客服表单。本站为独立玩家资料站。`

## Exclusivity matrix

- New English support title/description: expected on `/support`, plus the other non-zh `/support` locale routes (`/de/support`, `/es/support`, `/pt/support`, `/ru/support`) because the component shares one English branch for all non-zh locales (pre-existing design, unchanged by this diff). Must not appear on `/zh/support`, any guide page, or any other route.
- New English key-art title/description: expected on `/guides/guide/key-art` only. Must not appear on the localized key-art pages (they keep their own untouched frontmatter) or any other route. The title may also appear in generated route listings derived from the same frontmatter (sitemap entry, llms.txt); those are metadata listings, not another page's title tag, and are expected.
- zh support strings: expected on `/zh/support` only, unchanged.

## Suggested commands (after `pnpm build`)

Grep the prerendered HTML; adjust the output directory to the build layout actually used (`.next/server/app` for a standard `next build`, or fetch the routes from `next start` or the preview instead). React escapes `&` as `&amp;` in HTML text, so the title greps use ampersand-free substrings.

```bash
grep -R -l --include='*.html' 'Phantom Blade Zero Support: Official Help' .next/server/app
grep -R -l --include='*.html' 'the official S-GAME form, patch notes, and step-by-step fixes' .next/server/app
grep -R -l --include='*.html' 'Phantom Blade Zero key art: the official images gallery' .next/server/app
grep -R -l --include='*.html' 'all four official images' .next/server/app
grep -R -l --include='*.html' '《影之刃零》客服入口与故障排查' .next/server/app
```

Expected results: the support English strings match only the support route output for en plus de/es/pt/ru (never zh); the key-art strings match only the English key-art route output; the zh string still matches the zh support route output.

Render-normal check: fetch both routes from the preview and expect HTTP 200 with their distinguishing sections intact — support: the `Fix it yourself first` FAQ heading, the patch-notes section and the S-GAME support form CTA; key-art: the four visual sections and the `Resolution and ratio at a glance` table. Metadata changed; layout and body copy did not.
