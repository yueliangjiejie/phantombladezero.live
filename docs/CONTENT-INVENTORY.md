# Content inventory

Last updated: **2026-11-01**

This is the editorial source of truth for published guide pages. Search demand and difficulty are marked `unknown` until first-party Search Console or a dated keyword export is available; they must not be invented from intuition.

| URL role | Cluster | Primary topic (EN / ZH) | Intent | Evidence basis | Published | Last source check | Internal links out per locale | Status |
| --- | --- | --- | --- | --- | --- | --- | ---: | --- |
| `/guides/guide/complete-guide` | Pillar | Phantom Blade Zero complete guide / 影之刃零完整指南 | Informational, navigational | Existing sourced site articles | 2026-10-31 | 2026-10-31 | 24 | Published |
| `/guides/guide/key-art` | Visual reference | official key art and image use / 官方主视觉与图片用途 | Informational | S-GAME images and editorial visual analysis | 2026-10-31 | 2026-10-31 | 4 | Published; image commentary, not a gameplay claim |
| `/guides/guide/getting-started` | Beginner | getting started, install, graphics / 新手入门、安装、画面设置 | Informational | S-GAME announcements and official Steam posts | 2026-10-30 | 2026-10-31 | 8 | Published |
| `/guides/guide/controller-and-display-options` | Beginner | controller remapping, screen ratios / 手柄改键、屏幕比例 | Informational | S-GAME launch letter on Steam | 2026-10-31 | 2026-10-31 | 3 | Published; exact menu controls unverified |
| `/guides/guide/game-overview` | Version | release, platforms, editions / 发售、平台、版本区别 | Informational, commercial | S-GAME and linked stores | 2026-10-30 | 2026-11-01 | 3 | Published |
| `/guides/guide/deluxe-edition-upgrade` | Version | Steam Standard-to-Deluxe upgrade / Steam 标准版升级豪华版 | Commercial | Official Steam DLC listing and S-GAME edition panel | 2026-10-31 | 2026-11-01 | 2 | Published; Steam-specific |
| `/guides/combat/first-week-combat-guide` | Combat | red and blue attacks, Sha-Chi / 红蓝招式、噬气、格挡闪避 | Informational, problem-solving | Dated launch coverage and official site | 2026-10-30 | 2026-10-30 | 3 | Published; refresh after combat patches |
| `/guides/combat/weapons-and-shadow-armaments` | Combat | weapons and Shadow Armaments / 武器与影之兵器 | Informational | 2024 official gameplay preview | 2026-10-30 | 2026-11-01 | 1 | Historical preview |
| `/guides/bosses/gold-masked-one` | Boss | Gold-Masked One guide / 金面人攻略 | Problem-solving | Dated launch coverage | 2026-10-30 | 2026-10-30 | 1 | Published; verify after patches |
| `/guides/bosses/hua-deathly-betrothed` | Boss | Hua boss guide / 华·生死新娘攻略 | Problem-solving | Dated launch coverage | 2026-10-30 | 2026-10-30 | 1 | Published; verify after patches |
| `/guides/bosses/three-faced-puppet` | Boss | Three-Faced Puppet guide / 三面傀儡攻略 | Problem-solving | Dated launch coverage | 2026-10-30 | 2026-11-01 | 3 | Published; verify after patches |
| `/guides/bosses/seven-star-sword-formation` | Boss | Seven-Star Sword Formation / 七星剑阵 | Informational | 2025 official gameplay preview | 2026-10-30 | 2026-11-01 | 1 | Historical preview |
| `/guides/news/day-one-patch` | News | day-one patch and NVIDIA advisory / 首日补丁与驱动提醒 | Informational, time-sensitive | S-GAME October 28 Steam announcement | 2026-10-31 | 2026-10-31 | 3 | Dated notice; refresh when new driver or patch guidance appears |
| `/guides/news/preload-and-launch` | News | preload space and time zones / 预载容量与解锁时间 | Informational, archival | S-GAME October 26 Steam announcement | 2026-10-31 | 2026-10-31 | 3 | Historical notice |
| `/guides/news/preorder-trailer` | News | preorder trailer and Mó Yuan / 预购预告片与魔渊 | Informational, archival | S-GAME August 12 announcement | 2026-10-31 | 2026-10-31 | 3 | Historical notice |
| `/guides/news/release-date-letter` | News | release-date change / 发售日期改期 | Informational, archival | S-GAME June 2 letter | 2026-10-31 | 2026-10-31 | 3 | Historical notice |

German, Spanish, Brazilian Portuguese, and Russian each have 10 of these 16 guide articles published under `/de`, `/es`, `/pt`, and `/ru`, plus a localized news hub. The translated set includes four official news articles, getting-started and complete guides, two historical gameplay previews, a game overview, and a Steam Deluxe upgrade explanation. Untranslated destinations in the reading maps are explicitly labelled as English. News source claims were last checked against the original S-GAME or official Steam notices on 2026-10-31; the newer guides' source links and terminology were checked on 2026-11-01. Translation publication dates are not the original announcement dates. The other six guide rows have no published versions in those languages. See [multilingual status](MULTILINGUAL-STATUS.md).

## Planned clusters — create only when evidence exists

| Cluster | Next useful page | Publication gate |
| --- | --- | --- |
| Beginner | graphics settings by performance target | Current-version screenshots or a reliable benchmark source |
| Combat | parry, dodge, and counter reference | Verified current controls and move behavior by platform |
| Boss | one page per additional real boss | Official name plus reliable current-version encounter source |
| Version | post-launch update history beyond the day-one notice | Dated official patch notes with version identifiers |
| News | each new important announcement or interview | Original source, publication date, and a distinct reader question |
| Characters | one profile per officially named character | Official name, role, and cited current-version source; mark speculation clearly |
| Story | chronology and setting reference | Official story material with a dated source; avoid invented endings or hidden conditions |
| Color study | visual analysis of officially released images | Source URL, usage rights check, and clearly identified editorial interpretation |

## Maintenance rules

- Update `Last source check` only after opening the cited source; changing layout or links does not count as a source review.
- Count Markdown links whose target starts with `/` when updating `Internal links out per locale`.
- Add a new page only when it solves a distinct reader task and has a reliable factual basis. Do not create empty category pages or one page per keyword variation.
- Review launch guides after a material gameplay patch; keep historical preview pages labelled as previews.
- Once Search Console access is available, append a dated sheet or export with property, search type, country, device, date range, query/page dimensions, and whether the data is final or fresh.
