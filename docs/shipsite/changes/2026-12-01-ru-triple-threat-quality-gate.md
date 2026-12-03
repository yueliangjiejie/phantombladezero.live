# 质量门禁与验收证据 · /ru/guides/triple-threat

- 变更 ID：`chg-2a70f3f11b8f448c8e9c`
- 策略 ID：`strat-2026-12-01-185ad844`
- 任务 ID：`task_c89d6b9f98df42498631`（质量门禁与验收证据）
- 基准提交：`c9e11c4d1004751ec2a58ad76c2dd6262ab1937e`
- 变更日期：2026-12-01
- 记录人：Shipsite 质量 Agent

## 0. 方法与边界（如实声明）

本次运行**没有执行任何命令**（无 shell、无构建、无预览、无部署）。下文所有「已核对」结论均来自**对基准提交下仓库文件内容的只读静态审查**：

- `content/localized-guides/ru/triple-threat.mdx`（新页正文）
- `content/localized-guides/ru/three-faced-puppet.mdx`
- `content/localized-guides/ru/triple-threat-quest.mdx`
- `src/app/ru/guides/triple-threat/page.tsx`
- `src/app/ru/page.tsx`、`src/app/ru/guides/bosses/page.tsx`（入口链接）
- `src/app/sitemap.ts`、`scripts/validate-site.ts`、`package.json`

`pnpm quality:gate`（Prettier → ESLint → tsc → validate:site → build）由 runtime / CI 执行并记录，本文档**不代为声明其通过**。凡是只能由构建或渲染产物确认的项（H1 实际输出标签、sitemap 实际 `<loc>`、预览可达性），一律标注为 `PENDING-RUNTIME`。

状态图例：
- **PASS（静态）**：可由基准提交的文件内容确定，证据见下方引用。
- **PENDING-RUNTIME**：需由 `pnpm quality:gate` / 构建产物 / 预览环境确认。
- **RISK**：静态审查发现的可复现问题或未覆盖项，附修复建议。

## 1. 验收逐条结果

| # | 验收项 | 结论 |
|---|---|---|
| 1 | 新页 title / meta description / H1 均以 `phantom blade zero тройная угроза` 为主词，首屏有俄语一句话答案 | **PASS（静态）** — title、description、正文首段均已核对；H1 的 DOM 标签属 `PENDING-RUNTIME`（见 2.2） |
| 2 | 新页与 `/ru/guides/bosses/three-faced-puppet`、`/ru/guides/guide/triple-threat-quest` 三页互链；俄语首页与俄语 boss 列表页均可进入 | **PASS（静态）** — 六个方向全部核对，见 3 |
| 3 | `lastModified` 准确、新页在 sitemap 中，构建与质量检查通过 | **PASS（静态）** 于 `lastModified` 与 sitemap 代码路径；**PENDING-RUNTIME** 于「构建与质量检查通过」，见 4、5 |

## 2. 验收 1：关键词主词与首屏俄语答案

### 2.1 title / description（PASS，静态）

`content/localized-guides/ru/triple-threat.mdx` frontmatter：

```yaml
title: 'Phantom Blade Zero тройная угроза: как пройти бой'
description: 'Phantom Blade Zero тройная угроза: что это за задание, где начинается бой, как проходить три лица и фазу «трехликая марионетка», какие ошибки мешают и как сэкономить время.'
date: '2026-12-01'
lastModified: '2026-12-01'
badge: 'Гид по бою · проверено 1 декабря 2026'
```

- `title` 以关键词 `Phantom Blade Zero тройная угроза` **开头**，满足「主词」。
- `description` 同样以该关键词开头，且包含变体词 `трехликая марионетка`。
- `src/app/ru/guides/triple-threat/page.tsx` 使用 `localizedGuideMetadata('ru', 'triple-threat')`，即 metadata 由上述 frontmatter 派生（同一 slug、同一文件），标题/描述不会与正文分叉。

### 2.2 H1（PASS（静态）于字符串；PENDING-RUNTIME 于标签）

同页 `src/app/ru/guides/triple-threat/page.tsx` 渲染 `<LocalizedGuide locale="ru" slug="triple-threat" />`，H1 文本来源即上文 frontmatter `title`（全站本地化指南共用该组件）。因此**H1 文本已确认包含主词**；`<h1>` 标签的实际输出由 `src/components/site/LocalizedGuide.tsx` 决定，该文件不在本次可读快照内，故标注 `PENDING-RUNTIME`，需用构建产物或预览页面确认：

```bash
curl -s https://<origin>/ru/guides/triple-threat | grep -o '<h1[^>]*>[^<]*</h1>'
# 期望：<h1 ...>Phantom Blade Zero тройная угроза: как пройти бой</h1>
```

### 2.3 首屏俄语一句话答案（PASS，静态）

frontmatter 之后的第一段即为单句答案：

> **Короткий ответ:** phantom blade zero тройная угроза — это задание и реванш с Трёхликой марионеткой: начните у колокола Леди Раскола в Плачущей Долине Ручья, соберите цветы памяти, а в бою уклоняйтесь от чёрного дыма, парируйте синие сигналы, берегите Sha-Chi для фазы «трехликая марионетка» и наказывайте только после полной серии.

- 单句（冒号后为并列从句），直接回答「这场三连战是什么 + 怎么过」。
- 同时命中主词（全小写写法）与变体 `трехликая марионетка`。
- 位置在正文最前、任何 `> **Спойлеры:**` 提示之前，属首屏内容。

## 3. 验收 2：三页互链与入口链接

### 3.1 三页互链（PASS，静态；六向全通）

| 源页面 | 目标 | 证据（源文件中的链接） |
|---|---|---|
| `content/localized-guides/ru/triple-threat.mdx` | `/ru/guides/bosses/three-faced-puppet` | 正文两处：「чистая тактика босса … в [гиде по Трёхликой марионетке](/ru/guides/bosses/three-faced-puppet)」；FAQ 小节同链接 |
| `content/localized-guides/ru/triple-threat.mdx` | `/ru/guides/guide/triple-threat-quest` | 「пошаговая охота … в [прохождение задания «Тройная угроза»](/ru/guides/guide/triple-threat-quest)」 |
| `content/localized-guides/ru/three-faced-puppet.mdx` | `/ru/guides/triple-threat` | 「Полный разбор трёх лиц и фазы «трехликая марионетка» — в [гиде по «Тройной угрозе»](/ru/guides/triple-threat)」 |
| `content/localized-guides/ru/three-faced-puppet.mdx` | `/ru/guides/guide/triple-threat-quest` | 「пошаговая охота за цветами памяти — в [прохождении задания](/ru/guides/guide/triple-threat-quest)」 |
| `content/localized-guides/ru/triple-threat-quest.mdx` | `/ru/guides/triple-threat` | 「Стратегия самого боя … — в [гиде по «Тройной угрозе»](/ru/guides/triple-threat)」 |
| `content/localized-guides/ru/triple-threat-quest.mdx` | `/ru/guides/bosses/three-faced-puppet` | 「тактика босса без шагов задания — в [гиде по Трёхликой марионетке](/ru/guides/bosses/three-faced-puppet)」 |

三页均使用带 locale 前缀的 `/ru/...` 形式，与 `scripts/validate-site.ts` 中「非默认 locale 链接必须带自身前缀」的规则方向一致（该校验器目前只扫描 `content/guides/**` 与 `content/translation-drafts/**`，不含 `content/localized-guides/**`，故这三页的链接由本文档与构建/爬虫确认，见 5.2 的覆盖面说明）。

### 3.2 入口链接（PASS，静态）

- 俄语首页 `src/app/ru/page.tsx`：在 `<NewsHub locale="ru" />` 之后新增独立 `<section aria-label="Новый гид: тройная угроза">`，内含 `href="/ru/guides/triple-threat"` 的 `next/link` 卡片，标题「Phantom Blade Zero тройная угроза: как пройти бой」。
- 俄语 boss 列表 `src/app/ru/guides/bosses/page.tsx`：同样在 `<LocalizedBossHub locale="ru" />` 之后新增 `<section aria-label="Свежий разбор боя: тройная угроза">`，`href="/ru/guides/triple-threat"`，文案指向三张脸与 `трехликая марионетка` 阶段。
- 两处均为追加式渲染，未修改 hub 组件内部顺序，与注释声明一致。
- 路由存在性：`src/app/ru/guides/triple-threat/page.tsx` 确实存在，入口链接不会指向 404。

### 3.3 入口可达性（PENDING-RUNTIME）

入口是 `next/link` 组件、无客户端条件分支，静态渲染下应出现在 HTML 中。需构建/预览确认：

```bash
curl -s https://<origin>/ru | grep -c '/ru/guides/triple-threat'          # 期望 >= 1
curl -s https://<origin>/ru/guides/bosses | grep -c '/ru/guides/triple-threat'  # 期望 >= 1
```

## 4. 验收 3a：lastModified 准确性

| 文件 | `date` | `lastModified` | 判定 |
|---|---|---|---|
| `content/localized-guides/ru/triple-threat.mdx` | `2026-12-01` | `2026-12-01` | **PASS**：与本次变更日期（2026-12-01）一致；`lastModified >= date`，满足 `scripts/validate-site.ts` 的 `validEditorialDates` 形状要求 |
| `content/localized-guides/ru/three-faced-puppet.mdx` | `2026-11-02` | `2026-12-01` | **PASS（日期合法）**，但正文/徽章不一致，见 RISK-2 |
| `content/localized-guides/ru/triple-threat-quest.mdx` | `2026-11-11` | `2026-12-01` | 日期合法 |

frontmatter 内部自洽性（新页）：`badge: 'Гид по бою · проверено 1 декабря 2026'` 与文末「Проверено **1 декабря 2026**」均为 2026-12-01，与 `lastModified` 三处对齐，未出现「声明日期 > 实际编辑日期」的虚高。

**RISK-1（建议修复，非阻断）**：`src/app/sitemap.ts` 的 `localizedLastModified()` 对 `/` 与 `/guides/bosses` 硬编码返回 `'2026-11-02'`：

```ts
if (pagePath === '/' || pagePath === '/guides/bosses') return '2026-11-02';
```

本次在俄语首页与俄语 boss 列表新增了入口区块，理论上这两条 sitemap `lastmod` 应推进到 2026-12-01。当前保持 2026-11-02 属「保守、不虚高」，不构成验收失败，但严格意义上低估了页面变更。修复建议：把该硬编码改为常量（如 `HUB_LAST_MODIFIED = '2026-12-01'`），或在 hub 增加入口时同步更新。

## 5. 验收 3b：新页进入 sitemap

### 5.1 代码路径（PASS，静态）

`src/app/sitemap.ts` 为单 locale 指南专设了登记表与取日期函数：

```ts
const SINGLE_LOCALE_GUIDE_ROUTES = [
  { locale: 'ru', pagePath: '/guides/triple-threat' },
] as const;
```

- 生成阶段：`for (const route of SINGLE_LOCALE_GUIDE_ROUTES) { if (coveredPaths.has(route.pagePath)) continue; singleLocalePages.push({ url: localeUrl(route.pagePath, route.locale), lastModified: localizedGuideDate(route.locale, route.pagePath), changeFrequency: 'monthly', priority: 0.6 }); }`
- URL 推导：`localeUrl('/guides/triple-threat', 'ru')` → `normalized = '/guides/triple-threat'`、`prefix = '/ru'` → **`${SITE}/ru/guides/triple-threat`**，与页面路由完全一致。
- 日期来源：`localizedGuideDate('ru', '/guides/triple-threat')` 读取 `content/localized-guides/ru/triple-threat.mdx` 的 `lastModified` → **`2026-12-01`**（非硬编码，不会与文章分叉）。
- 去重：`coveredPaths = new Set(internationalPaths)`，`internationalPaths` 含 `Object.values(LOCALIZED_GUIDE_PATHS)`；若 `LOCALIZED_GUIDE_PATHS` 已登记该 slug，则本单 locale 条目被跳过（注释声明的「LOCALIZED_GUIDE_PATHS 优先」）。
- 该条目不输出 hreflang alternates（代码注释说明：de/es/pt 版本不存在，指向 404 更差），与「俄语独有页面」定位一致。

### 5.2 验证方式（PENDING-RUNTIME）

```bash
pnpm build
# 静态构建产物（App Router 路由处理器的产物名）
grep -o '<loc>[^<]*triple-threat[^<]*</loc>' .next/server/app/sitemap.xml.body
# 期望：<loc>https://<domain>/ru/guides/triple-threat</loc>

# 预览/线上
curl -s https://<origin>/sitemap.xml | grep -c '<loc>[^<]*/ru/guides/triple-threat'   # 期望 1（不得出现 .com/zh/... 等其它前缀重复）
curl -s -o /dev/null -w '%{http_code}\n' https://<origin>/ru/guides/triple-threat      # 期望 200
```

**RISK-3（需在门禁时复核）**：`SINGLE_LOCALE_GUIDE_ROUTES` 的去重依赖 `src/config/news-locales.ts` 中的 `LOCALIZED_GUIDE_PATHS`。该文件不在本次快照内，无法确认 `/guides/triple-threat` 未被登记。若已被登记，`localizedPages` 会为 de/es/pt 尝试读取 `content/localized-guides/{de,es,pt}/triple-threat.mdx`（`LOCALIZED_FILES` 映射 + `matter(fs.readFileSync(...))`），而这三个文件并不存在 → 构建期 `ENOENT`。复核命令：

```bash
grep -n "triple-threat" src/config/news-locales.ts   # 期望：无输出
```

**RISK-4（覆盖面）**：`scripts/validate-site.ts` 对 `content/localized-guides/ru/**` 的逐篇校验只覆盖显式列出的 slug（`getting-started`、`complete-guide`、`weapons-and-shadow-armaments`、`seven-star-sword-formation`、`game-overview`、`deluxe-edition-upgrade`、`first-week-combat-guide`、`gold-masked-one`、`hua-deathly-betrothed`、`three-faced-puppet`、`controller-and-display-options`、`key-art`、`LOCALIZED_UTILITY_SLUGS`），**不包含 `triple-threat` 与 `triple-threat-quest`**。因此这两页的 frontmatter 完整性、正文字数、内链可达性不会被 `pnpm validate:site` 拦截；它们的保障来自 `pnpm build`（路由存在）与本文档的人工静态核对。若希望长期防回归，建议把这两个 slug 加入上述校验列表（属源码改动，超出本任务可写范围）。

## 6. 质量门禁矩阵（由 runtime/CI 执行）

| 门禁步骤 | 命令 | 本次状态 | 静态预判与关注点 |
|---|---|---|---|
| 格式 | `pnpm format:check` | PENDING-RUNTIME | 新增 TSX/MDX 使用仓库既有风格（单引号、2 空格、尾逗号、frontmatter 单引号）。风险点：`src/app/ru/page.tsx` 与 `src/app/ru/guides/bosses/page.tsx` 的 `import Link from 'next/link'` 位于 `@/...` 之后，若 `@ianvs/prettier-plugin-sort-imports` 配置了不同于默认的 importOrder，可能被要求重排。 |
| Lint | `pnpm lint` | PENDING-RUNTIME | 两处 `generateMetadata()` 为同步函数返回 metadata，与同目录既有页面写法一致；新增 `<section aria-label>` + `next/link` 无未使用变量。 |
| 类型 | `pnpm typecheck` | PENDING-RUNTIME | 新增代码仅 `Link`、`section`、字符串属性；未引入新类型。 |
| 站点校验 | `pnpm validate:site` | PENDING-RUNTIME | 见 RISK-4：不含 triple-threat，故预计不会因本页失败；但**不会**因此视为「本页已校验通过」。 |
| 构建 | `pnpm build` | PENDING-RUNTIME | 关键断言：`/ru/guides/triple-threat` 预渲染成功、`/ru` 与 `/ru/guides/bosses` 含入口链接、`sitemap.xml` 含 `https://<domain>/ru/guides/triple-threat` 且无重复 `<loc>`。另需确认 `localizedGuideDate` 的文件读取在 Cloudflare（`dynamic = 'force-static'`）路径下不触发运行时 fs。 |
| 复核 | deterministic review: SEO / internal links / sitemap / lastModified | 已由本文档提供证据 | 见第 2–5 节。 |

## 7. 遗留风险与修复建议汇总

| 编号 | 级别 | 描述 | 建议 |
|---|---|---|---|
| RISK-1 | 低（SEO 精度） | `/ru`、`/ru/guides/bosses` 的 sitemap `lastmod` 仍为 `2026-11-02`，未反映 2026-12-01 的入口区块新增 | 把 `sitemap.ts` 中的硬编码 hub 日期提为常量并随入口更新；属源码改动，需另开任务 |
| RISK-2 | 低（内容一致性） | `content/localized-guides/ru/three-faced-puppet.mdx`：`badge` 写「проверено 1 декабря 2026」，`lastModified` 为 `2026-12-01`，但文末源行仍写「Проверен **1 ноября 2026 года**」 | 将文末日期改为 1 декабря 2026（或把 badge/lastModified 回退），三处保持一致；属内容改动，需另开任务 |
| RISK-3 | 中（可导致构建失败） | 无法从快照确认 `LOCALIZED_GUIDE_PATHS` 未登记 `/guides/triple-threat`；若已登记，sitemap 会尝试读取不存在的 de/es/pt MDX | 门禁时执行 `grep -n "triple-threat" src/config/news-locales.ts`，期望无输出 |
| RISK-4 | 低（校验覆盖） | `validate-site.ts` 未纳入 `triple-threat` / `triple-threat-quest`，这两页无逐篇断言 | 后续把两 slug 加入本地化指南校验列表（需注意其外链/内链规则） |
| RISK-5 | 提示（可接受） | 该页不输出 hreflang alternates（代码有意为之，避免指向不存在的 de/es/pt） | 保持现状；若未来做多语种，再纳入 `LOCALIZED_GUIDE_PATHS` |
| NOTE-1 | 提示（SEO） | `description` 约 180+ 字符，SERP 可能被截断到约 155–160 字符 | 如需优化，可把「какие ошибки мешают и как сэкономить время」前移或精简；当前不影响验收 |

## 8. 结论

- 三项变更验收的**内容与代码层面证据齐备**：主词与首屏俄语答案、六向互链、两处入口、`lastModified` 与 sitemap 收录路径均已逐项核对通过（第 2–5 节）。
- **构建与质量门禁尚未在本记录内执行**，`pnpm quality:gate`、sitemap 实际条目、H1 实际标签、预览可达性均标注为 `PENDING-RUNTIME`，由 runtime/CI 执行并按第 5.2、6 节的命令逐条取证。
- 有 3 项遗留风险（RISK-1/2/3）不影响「新页可用、可收录、可互达」，但建议按建议修复，其中 RISK-3 必须在门禁时复核。
- 本文档**不声明**任何测试、构建、预览或部署已经发生。
