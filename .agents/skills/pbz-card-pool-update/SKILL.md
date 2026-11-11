---
name: pbz-card-pool-update
description: Maintain and expand the Phantom Blade Zero fan card pool (phantombladezero.live/gacha). Use whenever the game gets an update/DLC/new bosses or weapons revealed, when a new guide goes live on the site, when official Chinese names or official art become available, or the user asks to add/change/remove cards, tweak rarity, or update the card mini-game — even if they just say "加卡" / "出新卡了" / "更新卡池" / "新攻略上线了，翻徽章".
---

# PBZ Card Pool Update

The /gacha mini-game is a static page in this repo. Its entire content is one generated file:

```
scripts/pbz-cards/sources.json          ← single source of truth (edit ONLY this)
scripts/pbz-cards/build_pbz_dataset.py  → public/gacha/data.js  (deterministic build)
public/gacha/{engine,app}.js, styles.css, index.html, scripts/simulate.js  ← engine (don't touch for content updates)
```

Never hand-edit `data.js`. Never modify the original engine in the Obsidian vault
(`08.项目/23.wiki 百科/wikigacha/`) — that is the diggacha reference base; this repo holds the fork.

Data contract details (field semantics, stat formula, zh-fallback rules): read
`scripts/pbz-cards/sources.json` meta + the PBZ section of the vault's
`08.项目/23.wiki 百科/wikigacha/ADAPTER.md` if unsure.

## Hard rules (why they exist)

1. **No invented Chinese names.** Fill `zh`/`e2` only with official translations
   already verified on this site's guides (`content/guides/**/*.zh.mdx`) or official
   sources. Everything else stays empty and falls back to English. The site's
   credibility discipline is "never fabricate unverified names".
2. **Only official art.** Images come from pbz.s-game.com media (press shots,
   concept art) or official social posts — never third-party wiki screenshots.
   Credit is automatic via the `img` field + About tab text.
3. **Every card carries `src`** (source keys) — every name must be traceable to
   Game8 / Fextralife / Epic guide / official site / this site's guides.
4. **Non-commercial unchanged.** No ads on /gacha, license text stays as written
   in the build script (fan reference, takedown on request).
5. **Done = simulate PASS.** The task is not complete until
   `node public/gacha/scripts/simulate.js` prints `ALL CHECKS PASSED`.

## Step 1 — Research the new content

Cross-check at least two of these before adding names (single-source names get
`confidence: low` treatment — mark in the iteration log, not in the card):

- Game8 boss/Phantom Edge lists (has story-vs-optional markers)
- Fextralife wiki (region organization + epithets for full card names)
- Epic Games Store Phantom Edge locations guide
- Official site pbz.s-game.com + official social posts (also the only valid image source)

## Step 2 — Edit sources.json

Append card objects; existing `id` values are immutable (player saves reference
them). New-card template:

```json
{ "id": "boss-<kebab-name>", "en": "<Full Name, with epithet>", "zh": "",
  "e": "<one factual English sentence>", "e2": "",
  "tag": "boss", "rarity": 2, "region": "<one of meta regions>", "story": true,
  "src": ["fex-bosses", "game8-bosses"], "u": "/guides/bosses", "img": "" }
```

Rarity rules (keep the pool explainable — the About tab documents them):

| New content | rarity |
|---|---|
| Story-critical boss (chapter finale / plot key / secret) | 3 (SSR) |
| Other story bosses | 2 (SR) |
| Optional bosses, regions | 1 (R) |
| Phantom Edges, weapons, gear, cosmetics, concepts, quests, NPCs | 0 (N); community-favorite edges may be 2, guide-recommended ones 1 |

Tags: boss / edge / weapon / character / location / gear / cosmetic / concept / quest.
Link mapping (`u`): boss with a dedicated guide → `/guides/bosses/<slug>`;
other bosses → `/guides/bosses`; edges/weapons → `/guides/combat/weapons-and-shadow-armaments`;
concepts → the specific guide covering them. The build script derives the
"Read the guide vs Guide hub" badge from path depth — a new guide going live
usually means just pointing `u` at the new article.

Bump `meta.poolVersion` (1.0.0 → 1.1.0 for content adds).

## Step 3 — (optional) Official art

Official media paths appear in `https://pbz.s-game.com/jsc/media-data.js`.
Download with the proxy vars unset (local proxy is often dead):

```bash
unset HTTPS_PROXY HTTP_PROXY https_proxy http_proxy ALL_PROXY all_proxy; export no_proxy="*"
curl -sf --max-time 25 -H "Referer: https://pbz.s-game.com/" "https://pbz.s-game.com/assets/media/<path>.png" -o public/gacha/assets/<name>.png
sips -Z 420 <file>  # in-place resize; keep total assets small
```

Only assign an image when the mapping is unambiguous (official file naming or
visually confirmed). Reference it as `"img": "<filename>.png"` (build prefixes
`assets/`). Delete unused files from assets/ before shipping.

## Step 4 — Build & verify

```bash
python3 scripts/pbz-cards/build_pbz_dataset.py     # prints tier/tag/zh/art stats
node public/gacha/scripts/simulate.js 10000        # must print ALL CHECKS PASSED
python3 scripts/pbz-cards/build_pbz_dataset.py && git diff --stat public/gacha/data.js  # rerun must be byte-identical (determinism)
```

Sanity-check the printed tier distribution stays sensible (SSR single digits,
no empty tier). If a card count changed, that's expected to show in stats.

## Step 5 — Deploy

Content-only updates need no D1 step (schema unchanged):

```bash
pnpm cf:deploy
```

Known deploy quirks: OpenNext `Failed to copy ... estree-util-*` lines are
build-time-only warnings; if deploy actually aborts, `rm -rf .next .open-next`
and retry. Verify after deploy: `/gacha/` 200, `/zh/gacha` redirects to `/gacha/`,
`/gacha/data.js` shows the new `poolVersion`.

## Step 6 — Log it

Append one entry to the Obsidian vault iteration log
(`00.系统配置/知识库迭代日志.md`, ingest/maintenance prefix): trigger, cards
added/changed, rarity rationale, open questions. If this update also flipped
guide badges or added verified zh names, say so explicitly.

## Not this skill's scope

Engine/rhythm changes (pack regen, pity intervals, stat formula), new tiers,
new page features — those are product decisions for the user, not routine pool
maintenance. Ask first.
