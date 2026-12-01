# Change `chg-4038434a95a442e588c1` — Russian «Тройная угроза» optimization

Goal: earn clicks for the Russian cluster «тройная угроза phantom blade» / «трехликая марионетка phantom blade» / «золотая маска phantom blade» on the page that already answers it, `/ru/guides/bosses/three-faced-puppet`, without creating a duplicate Russian URL.

## Artifacts

- [`review-ru-triple-threat.md`](./review-ru-triple-threat.md) — deterministic review of title, meta description, H1, first-screen answer, in-body internal links, both entrypoint links, and the duplicate-route check.

## Touched implementation paths

- `content/localized-guides/ru/three-faced-puppet.mdx`
- `src/app/ru/guides/bosses/page.tsx`
- `src/app/ru/page.tsx`

No new route, redirect or localized content file was added for this query.
