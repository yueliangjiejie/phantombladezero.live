# Review evidence — Russian «Тройная угроза» optimization

Change `chg-4038434a95a442e588c1` answers the Russian query cluster «тройная угроза phantom blade» / «трехликая марионетка phantom blade» / «золотая маска phantom blade» by optimizing the page that already existed for it, `/ru/guides/bosses/three-faced-puppet`, instead of publishing a second URL. This artifact records the deterministic review of that work.

- Review task: `task_e7ce4b2fb3ba4b1a89ff`
- Pinned base commit: `44f23dc9cb7c8ef64e1aa2f26dd8950a298674ac`
- Upstream implementation tasks: `task_42e588c1-46d992d4` (1 file) and `task_42e588c1-4785b6cf` (2 files), both integrated into this change
- Files reviewed:
  - `content/localized-guides/ru/three-faced-puppet.mdx`
  - `src/app/ru/guides/bosses/page.tsx`
  - `src/app/ru/page.tsx`
- Files modified by this review: this artifact only — no implementation file was changed

## Overall verdict

All seven criteria below pass at source level. The rendered-page confirmation and the quality gate are executed by the governed runtime, not by this review, and their outcomes are recorded on the change record rather than in this file.

## 1. Title, meta description and H1 lead with «Тройная угроза» — pass

- `title`: `«Тройная угроза» (Triple Threat): Трёхликая марионетка — гид по боссу`. The target phrase leads the string and `Трёхликая марионетка` is preserved.
- `description`: opens with `«Тройная угроза» в Phantom Blade Zero: …` and within one sentence names `Трёхликой марионеткой`, the reward `Трёхголовая кукла` and the optionality question, so the snippet answers the query before the click.
- H1: the MDX body authors no `#` heading; the localized guide route derives the page H1 from the `title` frontmatter, which is the string quoted above. Source-level pass — see the caveat in section 8.

## 2. Russian first-screen answer — pass

The first screen opens with the `Также ищут:` line that spells out the three query variants, a spoiler warning, and then a bolded `**Короткий ответ:**` paragraph that answers the query directly in Russian:

- What the quest is: задание вокруг Аберрантной Трёхликой марионетки, начинается в Плачущей Долине Ручья у колокола Леди Раскола.
- Order of the three encounters: `первая встреча у колокола → сбор цветов памяти в Мираж-Поместье (цветок «Странствующего лекаря» в оперном театре и остальные цветы) → реванш в северо-восточном углу Плачущей Долины Ручья`.
- Reward: предмет задания `Трёхголовая кукла (Three-Headed Doll)` и прогресс истинной концовки.
- Whether it is mandatory: побеждать при первой встрече необязательно, но опубликованные гайды помечают всё задание как необходимое для истинной концовки, so it is not a purely optional detour.
- The paragraph also names the dodge-over-block advice for the black-smoke attack and links the step-by-step walkthrough.

## 3. In-body internal links — pass

The body links out to same-site guides with plain relative Markdown links, no placeholders and no external guide pages:

- `/ru/guides/guide/triple-threat-quest` — linked twice (answer paragraph and the «Что дальше» section)
- `/ru/guides/bosses` — linked twice (answer paragraph and the closing link block)
- `/ru/guides/combat/first-week-combat-guide` — combat basics, from the Sha-Chi section
- `/ru/guides/bosses/zuo-shang-true-long` — true-ending route tracker
- `/ru/guides/bosses/gold-masked-one` and `/ru/guides/bosses/hua-deathly-betrothed` — adjacent bosses
- `/ru/guides/guide/complete-guide` — full guide hub

## 4. Entry points from the Russian boss list and the Russian home page — pass

- `src/app/ru/guides/bosses/page.tsx` renders a highlight section above `<LocalizedBossHub locale="ru" />` with `<Link href="/ru/guides/bosses/three-faced-puppet">`, link text `Читать гид: Трёхликая марионетка и «Тройная угроза» →`, under the heading `Трёхликая марионетка: гид по боссу`.
- `src/app/ru/page.tsx` renders a home section below `<NewsHub locale="ru" />` with `<Link href="/ru/guides/bosses/three-faced-puppet">`, link text `Читать гид: «Тройная угроза» и Трёхликая марионетка →`.
- Both use `next/link` and the exact canonical path of the guide route (`/ru/guides/bosses/three-faced-puppet`), and both are visible anchors styled with `text-site-primary` plus `hover:underline`, so they are keyboard- and crawler-reachable rather than JS-only.

## 5. Existing facts and sourcing unchanged — pass

- Frontmatter still carries `date: '2026-11-02'`, `lastModified: '2026-11-26'` and `badge: 'Гид по боссу · внешний источник'`.
- One cited source: PC Gamer, Aberrant Three-Faced Puppet, 29 October 2026, checked 1 November 2026.
- The hedge on the Livingwood Talisman / Jagged Steel bleeding combination is retained: the quoted effectiveness percentage `не является постоянным официальным значением`.
- The spoiler note still states the advice is based on a published guide rather than the site's own playthrough, so no new first-hand claim was introduced.

## 6. No duplicate Russian route, redirect or clone page — pass

- The matched repository index for this review contains exactly one Russian localized guide for this boss: `content/localized-guides/ru/three-faced-puppet.mdx`. No sibling such as `content/localized-guides/ru/triple-threat.mdx` or `.../trehlikaya-marionetka.mdx` appears.
- No new `src/app/ru/**/page.tsx` route was added by the change; the two implementation patches only touched the MDX and the two existing entrypoint pages (1 file + 2 files, and one of those files is shared).
- `next.config.mjs` has no redirect whose source is a Russian «тройная угроза» slug, and `de`/`es`/`pt`/`ru` were already removed from the locale-redirect block, so the Russian page is not being redirected away.
- Search Console already served `/ru/guides/bosses` for this cluster; the change consolidates the signals onto one canonical guide URL instead of splitting them across a second Russian URL.

Caveat: the review snapshot exposed a matched file index, not a full recursive tree listing, so this duplicate check is bounded by that index. A full-tree sweep is covered by `pnpm validate:site` and the generated sitemap in the build, which the runtime executes.

## 7. Rendering and quality gate — delegated to the runtime

This review agent has no build, preview or network access, so it does not self-report any of these outcomes. The governed runtime runs the required checks after this patch and records pass/fail on the change record.

- `pnpm format:check` — Prettier formatting of this artifact and the changed sources.
- `pnpm lint` — ESLint over the two changed `page.tsx` entrypoints.
- `pnpm typecheck` — `tsc --noEmit` over the workspace.
- `pnpm validate:site` — template contract: locales, routes, generated config; this is the automated guard against a duplicated or orphaned Russian route.
- `pnpm build` — Next.js production build, including MDX compilation for the guide and static rendering of both entrypoints.
- Preview confirmation (page opens and the title, meta description, answer paragraph, in-body links and both entrypoint links are visible) belongs to the runtime's preview step for this change.

Status at authoring time: pending runtime execution — recorded on the change record, intentionally not asserted here.

## 8. Residual risks and follow-ups

- The H1 is derived from the `title` frontmatter by the localized guide layout, which was outside the loaded review snapshot. If that layout ever stops mapping `title` to the H1, criterion 1 regresses without any content change — worth a spot check in the preview.
- Keeping this a single page is the whole point of the change. Publishing a separate Russian URL for «Тройная угроза» later would re-split the query signals that this consolidation fixes.
- PC Gamer remains the only citation. If a patch moves the Memory Flowers, update the «Что дальше в задании «Тройная угроза»» section and `lastModified` rather than the short answer, so the first screen stays stable.
- The cluster also includes «золотая маска phantom blade»; that keyword is served by a separate in-body link to `/ru/guides/bosses/gold-masked-one`, not by retitling this page.
