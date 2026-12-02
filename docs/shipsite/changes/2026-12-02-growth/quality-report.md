# 质量门与验收复核 — 2026-12-02 增长窗口

复核对象：变更分支（pinned base `464e95496ad0`），含两项决定项的实现。

- `strat-2026-12-02-fbf21bec` 首页补 `use` 漏斗事件
- `strat-2026-12-02-185ad844` 新页 `/ru/guides/triple-threat`（俄语）

本文件是本次任务的**唯一产出物**。本次任务**没有**修改任何实现文件、内容页、配置或依赖。

## 0. 取证能力声明（必读）

- 本 Agent 在**无 shell** 的仓库快照中执行，**没有运行** `pnpm format:check`、`pnpm lint`、`pnpm typecheck`、`pnpm validate:site`、`pnpm build`，也没有运行复合门禁 `pnpm quality:gate`。
- 因此 §2 只记录「命令定义 + 判据 + 本变更触碰面 + 静态预检发现」；退出码与原始报错文本由运行时在同一分支上执行后回填。本文件**不主张**任何一步已通过或已失败。
- 归因口径引用 `docs/shipsite/changes/2026-12-02-growth/ci-baseline.md`：§4.1 归因矩阵、§5.1 可豁免、§5.2 必须修复、§5.3 汇报格式。

## 1. 本变更触碰面（复核依据）

- 新增组件 `src/components/site/HomeUseTracker.tsx`（client component，只 `import { useEffect, useRef } from 'react'`）。
- `src/components/site/HomeBlocks.tsx` 在 `ui-home-stack` 内挂载 `<HomeUseTracker />`，组件返回 `null`。
- 新增页面路由 `src/app/ru/guides/triple-threat/page.tsx`（`force-static` + `generateMetadata` + `LocalizedGuide`）。
- 新增内容 `content/localized-guides/ru/triple-threat.mdx`（`date` 与 `lastModified` 均为 `2026-12-02`）。
- 既有俄语页回链：`content/localized-guides/ru/three-faced-puppet.mdx`、`content/localized-guides/ru/triple-threat-quest.mdx`。
- 俄语入口：`src/app/ru/page.tsx`、`src/app/ru/guides/bosses/page.tsx` 各加一条指向 `/ru/guides/triple-threat` 的链接。
- `src/app/sitemap.ts` 新增 `tripleThreatPages` 条目（`lastModified: '2026-12-02'`）。
- `package.json`、锁文件、`template-contract.json`：**本变更未触碰**。

## 2. quality:gate 逐步记录

复合门禁定义（`package.json` → `scripts.quality:gate`，`&&` 短路）：

```text
pnpm format:check && pnpm lint && pnpm typecheck && pnpm validate:site && pnpm build
```

回填要求：每一步都要留「命令原文 / 退出码 / 失败首段原文 / 归因」四项；短路语义下整条门禁只会暴露第一个失败点，因此归因必须来自逐子步骤执行（ci-baseline §5.3、§8）。

### 2.1 `pnpm format:check`（`prettier --check .`）

- 判据：本变更新增/修改的文件必须 Prettier 干净；未触碰文件的历史 `[warn]` 才可计入 §5.1 豁免。
- 静态预检：新增的 `.tsx` / `.mdx` / 本报告均为纯文本新增，无生成物、无锁文件改动。`src/components/site/HomeUseTracker.tsx` 使用单引号、分号、尾逗号、2 空格缩进，与仓库既有风格一致。
- 静态预检（风险，需日志确认）：`docs/shipsite/changes/2026-12-02-growth/ci-baseline.md` 内含多张未对齐的 Markdown 表格。如果该仓库 Prettier 对 Markdown 表格执行列宽对齐（默认行为），`format:check` 会在这个**规划文档**上报 `[warn]`，而不是在两项实现上。该文件属本变更窗口内的文档产物，修法是 `pnpm format`（或 `prettier --write` 该文件），不属实现文件改动。
- 运行时回填：`EXIT_format=____`，失败首段原文：`____`。

### 2.2 `pnpm lint`（`eslint .`）

- 判据：本变更新增文件不得引入新的 ESLint error；既有规则命中在未触碰文件中的问题按 §5.1 处理。
- 静态预检：`HomeUseTracker.tsx` 只有 `useEffect` + `useRef`，effect 依赖数组为 `[]` 且不引用外部响应式值（只用 `ref` 与浏览器全局），不触发 `react-hooks/exhaustive-deps`；无 `any`、无未使用变量、无 `console`；命名导出 `HomeUseTracker` 与 `HomeBlocks.tsx` 的具名导入一致。
- 运行时回填：`EXIT_lint=____`，`✖ N problems (X errors, Y warnings)` 原文：`____`。

### 2.3 `pnpm typecheck`（`tsc --noEmit`）

- 判据：新增路由与组件的导入、类型必须通过 `strict` 检查。
- 静态预检：
  - `HomeUseTracker.tsx` 用 `Window & { plausible?: PlausibleFn }` 做交叉类型断言后取 `window.plausible`，再 `typeof plausible !== 'function'` 收窄后才调用，`strict` 下不产生隐式 any。
  - `resolveNode()` 分别处理 `Element`、`Node`（取 `parentElement`）、其他（`null`），返回类型标注为 `Element | null`，与调用处 `sectionLabel` / `targetLabel` 参数类型匹配。
  - props 值统一经 `toProp()` 归一化为 `string`，`PlausibleProps = Record<string, string>` 成立。
  - `src/app/ru/guides/triple-threat/page.tsx` 的导入路径与导出名与同目录既有路由模式一致。
- 运行时回填：`EXIT_typecheck=____`，`error TSxxxx` 原文：`____`。

### 2.4 `pnpm validate:site`（`tsx scripts/validate-site.ts`）

按 ci-baseline §6「七类既有校验」逐条静态核对（这七类属 §5.2 必须修复，不可用基线问题豁免）：

1. locale 全量回退（`content/guides/<slug>.<locale>.mdx`）：本变更未新增/删除 `content/guides/**` 下的默认语言 guide，新页走独立的 `src/app/ru/**` 路由与 `content/localized-guides/ru/**`，不改默认语言内容树。
2. 站内链接必须命中 `knownRoutes`：新页正文的站内链接只有 `/ru/guides/bosses/three-faced-puppet`、`/ru/guides/guide/triple-threat-quest`、`/ru/guides/bosses`、`/ru/guides/guide/complete-guide`、`/ru/guides/combat/first-week-combat-guide`；其中后三条在本变更之前已被 `three-faced-puppet.mdx` 引用，属既有已知路由。两处入口页只新增 `/ru/guides/triple-threat`，该路由由本变更新增的 `src/app/ru/guides/triple-threat/page.tsx` 提供。
3. locale 前缀：新页与两处入口页中的站内链接全部为 `/ru/...` 前缀，无缺前缀链接。
4. 上下文内链：新页被 `three-faced-puppet.mdx`（首段「Также ищут」）与 `triple-threat-quest.mdx`（「Короткий ответ」段）正文互链，新页自身也向这两页外链，满足「同 locale 其他页面正文链入 + 自身外链」。
5. 首页 block 目标路由：`HomeBlocks.tsx` 只新增 `<HomeUseTracker />`（渲染 `null`），未新增或修改任何 block 的 `href`，不扩大该断言面。
6. 格式与文案预算：`content/localized-guides/ru/triple-threat.mdx` 的 `date` 与 `lastModified` 均为 `2026-12-02`，格式 `YYYY-MM-DD`，满足 `lastModified >= date`。
7. 契约哈希：本变更未触碰 `template-contract.json`，`site manifest template contract hash drift` 不会被本变更触发。

- 运行时回填：`EXIT_validate=____`，`SITE_VALIDATE_ERROR ...` 行原文与结尾 `SITE_VALIDATE_DONE status=... checks=... errors=...`：`____`。

### 2.5 `pnpm build`（`next build`）

- 判据：新路由与新组件必须能编译并静态产出。
- 静态预检：新页 `export const dynamic = 'force-static'`、`generateMetadata()` 无参数、默认导出渲染 `<LocalizedGuide locale="ru" slug="triple-threat" />`，与同目录既有 `[category]/[slug]` 页同构；`HomeUseTracker` 为命名导出的 client component（`'use client'`），由 `HomeBlocks.tsx` 具名导入后挂载。
- 运行时回填：`EXIT_build=____`，`Failed to compile` / `Error:` 首段原文：`____`。

### 2.6 整条门禁（CI 同构）

```text
pnpm quality:gate
```

运行时回填：`EXIT_gate=____`；若失败，按 §5.3 汇报格式记录「失败步骤 / 报错摘要 / 归因 / 豁免项 / 已修复项」。

## 3. 失败归属结论

- 基线证据状态：`docs/shipsite/changes/2026-12-02-growth/ci-baseline.md` 的 §4（逐步结果）仍全部标注「未采集」，§7.2 的两个互斥选项均未勾选。也就是说，**仓库内目前没有任何一条已采集的基线通过/失败证据**，历史三个分支（`chg_4038434a`、`chg_ad000ee3`、`chg_4c8d7c3f`）的报错文本也已被日志清理覆盖。
- 因此本报告的归属结论只能有两种形态，二者必须以运行时日志为准，不得预填：
  - 若 `pnpm quality:gate` 在本分支退出码为 0 → 本变更无新增失败项，结论「通过」。
  - 若非 0 → 用同一 Node 24 / pnpm 10.34.5 / `--frozen-lockfile` 在 base 与本分支逐字比对报错行：逐字相同且不在本变更触碰文件内 → 场景 A 基线失败，按 §5.1 豁免并列出原文；本分支出现新报错行（或落在本变更触碰文件内）→ 场景 B/C，按 §5.2 必须修复，不可豁免。
- 本 Agent 的静态复核结论（不替代运行时日志）：**在 §2 各步骤的预检范围内，未发现本变更引入的新失败面**，理由即 §2.1 至 §2.5 逐条列出的证据；同时也不主张基线为绿。
- 已知的一处「可能与基线同名」的失败候选：`ci-baseline.md` 自身的 Markdown 表格格式（见 §2.1）。若 `format:check` 恰好只在该文件上报错，归属为**文档格式**，与本变更两项实现无关，修一行格式化即可，不应被误记为本变更引入的功能缺陷。

## 4. 验收逐条核对

### 4.1 验收一：首页 `use` 事件（`strat-2026-12-02-fbf21bec`）

判定：**通过（静态代码复核）**。运行时门禁结果见 §2。

- 一次性：`HomeUseTracker.tsx` 用 `const sent = useRef(false)`，`send()` 内先判 `if (sent.current) return`，在调用 `plausible(...)` 之前置 `sent.current = true`；`useEffect` 开头也判一次 `sent.current`。同一页面视图内最多发一次。
- 上下文全部为字符串：`props` 的五个键 `locale` / `path` / `action` / `element` / `target` 全部经 `toProp()` 返回 `string`（空白折叠、`trim`、超长截断到 80 字符，空值给 fallback），类型为 `Record<string, string>`，无数字或布尔。
- 站点既有统计通道：只读 `(window as AnalyticsWindow).plausible`，`typeof plausible !== 'function'` 时直接放弃（不加载脚本、不 polyfill），与变更说明「与 ShareActions / ArticleFeedback 同一通道」一致；**未新增第三方服务**。
- 无行为改变：组件 `return null`；监听用 `document.addEventListener('click' | 'keydown', handler, true)`（捕获阶段），handler 内**没有** `preventDefault` / `stopPropagation`；未改任何样式、DOM 结构或既有交互；`HomeBlocks.tsx` 只在 `ui-home-stack` 内多挂一个渲染 `null` 的组件。
- 非 `/` 路径不发：`isHomePath(pathname)` 以 `pathname.replace(/\/+$/, '') === ''` 判定，`/ru`、`/zh`、`/guides` 等一律为 `false`，`useEffect` 提前 `return`（`/` 与带尾斜杠的 `//` 形态才为真）。此外该组件只由 `HomeBlocks.tsx` 渲染，俄语首页走 `src/app/ru/page.tsx` 的 `NewsHub`，不经过本组件，其他语言页面行为不变。
- 备注（非阻断）：「首次点击或键盘激活」的监听挂在 `document` 上而非限定的主内容区，因此页头/页脚点击也会触发那唯一一次事件；因为是一次性发送且 `element` / `target` 字段记录了落点（`sectionLabel()` 优先读 `data-home-section`，退化到 `main` / `section` 等 landmark），漏斗侧可按字段过滤，不影响「只发一次」与「不改行为」两条硬要求。

### 4.2 验收二：新页关键词与首屏俄语答案（`strat-2026-12-02-185ad844`）

判定：**通过（静态内容复核）**。

- 主词命中：`content/localized-guides/ru/triple-threat.mdx` frontmatter `title` 为「Phantom Blade Zero тройная угроза: как пройти три боя, награда и нужно ли это задание」；`description` 以「Phantom Blade Zero тройная угроза — что это за три боя…」开头；正文 H1 为「Phantom Blade Zero тройная угроза: что это, как пройти и что дают」。标题、描述、H1 三处均以主词起头。
- 变体词覆盖：`трехликая марионетка` 出现在「Фаза 2 — смена лица и «трехликая марионетка»」小节与 FAQ 标题「Phantom Blade Zero трехликая марионетка — это обязательный босс?」；`тройная угроза phantom blade zero` 出现在 FAQ 标题与首问。
- 首屏俄语答案：H1 之后第一段即 `**Короткий ответ:**`，一句话内交代四件事——是什么（задание вокруг Аберрантной Трёхликой марионетки，вход у колокола Леди Раскола в Плачущей Долине Ручья，три последовательных боя-фазы）、怎么过（уклон в сторону от чёрного дыма、不把 Sha-Chi 花在格挡、лёгкие удары 打窗口、破防后重击）、奖励（**Трёхголовая кукла / Three-Headed Doll**）、是否必做（对主线非必需，但社区标记为真结局所需）。
- 大纲与决定项一致：①触发条件与位置（「Где начинается … и условия появления」）②三张脸各自打法（三个阶段小节，含 трехликая марионетка 阶段）③常见失败原因与省时打法（「Почему проигрывают и как сэкономить время」，六条 + 时间线）④FAQ 覆盖变体词。
- 备注（需运行时确认的残余风险）：本页是仓库内**首个在 MDX 正文里自带 `# ` 一级标题**的俄语 guide（同目录 `three-faced-puppet.mdx`、`triple-threat-quest.mdx` 均无正文 H1）。若 `LocalizedGuide` 布局同时把 frontmatter `title` 渲染为 `<h1>`，该页会出现两个 H1。这不影响本条验收（要求 H1 含主词，已满足），但属可访问性/SEO 细节，需 `pnpm build` 或页面渲染确认后再决定是否去掉正文 H1；`src/components/site/LocalizedGuide.tsx` 不在本次可读范围内，故此处不给出结论。

### 4.3 验收三：互链、两处入口、真实 lastModified、sitemap（`strat-2026-12-02-185ad844`）

判定：**通过（静态内容复核）**。

- 三页互链（双向闭合）：
  - 新页 → `/ru/guides/bosses/three-faced-puppet`（首段「Что важно знать до входа」、Фаза 2、FAQ、「Money Flower-охота」行尾互链区、Источники 前的内链区，多次出现）。
  - 新页 → `/ru/guides/guide/triple-threat-quest`（同上多处）。
  - `content/localized-guides/ru/three-faced-puppet.mdx` → `/ru/guides/triple-threat`（首段「Также ищут」）。
  - `content/localized-guides/ru/triple-threat-quest.mdx` → `/ru/guides/triple-threat`（「Короткий ответ」段）。
- 两处入口：`src/app/ru/page.tsx` 在 `NewsHub` 之后新增指向 `/ru/guides/triple-threat` 的 `Link`（文案「Тройная угроза в Phantom Blade Zero: как пройти три боя и что дают」）；`src/app/ru/guides/bosses/page.tsx` 同样新增一条 `Link`。
- 路由存在：`src/app/ru/guides/triple-threat/page.tsx` 提供 `force-static` 页面与 `localizedGuideMetadata('ru', 'triple-threat')`，路径与链接目标一致（三段式 `/ru/guides/triple-threat`）。
- 真实 lastModified：frontmatter `date: '2026-12-02'` / `lastModified: '2026-12-02'`，正文末尾「Проверено **2 декабря 2026**」，badge 亦为「проверено 2026-12-02」；与策划执行日 2026-12-02 一致，非占位日期。
- sitemap 收录：`src/app/sitemap.ts` 的 `tripleThreatPages` 数组返回 `${SITE}/ru/guides/triple-threat`，`lastModified: '2026-12-02'`，`changeFrequency: 'monthly'`，`priority: 0.6`，并随 `return [...published, ...localizedPages, ...tripleThreatPages]` 进入 `sitemap.xml`。代码注释说明该三段式路由不进 `config/news-locales` 注册表、只广播俄语 URL（不给会 404 的 hreflang）。
- 备注（非阻断，供后续判断）：`localizedLastModified()` 对 `/` 与 `/guides/bosses` 硬编码返回 `2026-11-02`，而本次这两个俄语入口页各新增了一条链接（内容确有变化）。本条验收只要求「新页 lastModified 真实 + 新页进 sitemap」，已满足；入口页 sitemap 时间戳是否随之更新是另一个问题，未纳入本次范围。

### 4.4 未新增依赖与第三方服务

判定：**通过（静态复核）**。

- `package.json` 的 `dependencies` / `devDependencies` / `pnpm.overrides` / `pnpm.onlyBuiltDependencies` 与 base 一致；本变更没有任何 `package.json` 或 `pnpm-lock.yaml` 编辑。
- `src/components/site/HomeUseTracker.tsx` 只从 `react` 导入 `useEffect`、`useRef`，不引第三方库；统计走的是页面既有的全局 `window.plausible`，未注入 `<script>`、未新增域名或测量 ID。
- 新页是纯 MDX + 既有 `LocalizedGuide` 组件与既有 `Link` 组件，未引入新包或新服务。
- 本复核报告本身只是 Markdown 文档。

## 5. 残余风险与待确认项

1. `pnpm format:check` 是否在 `docs/shipsite/changes/2026-12-02-growth/ci-baseline.md`（本变更窗口内的规划文档，未对齐 Markdown 表格）上报错——见 §2.1，需日志确认；若确认，归因为文档格式而非两项实现。
2. 新 MDX 自带 `# ` H1 是否与 `LocalizedGuide` 布局 H1 重复——见 §4.2 备注，需渲染/构建确认。
3. `use` 事件监听范围为 `document`（含页头页脚）而非严格的主内容区——见 §4.1 备注，属口径细节，不违反一次性、字符串上下文、不改行为、非 `/` 不发四条硬要求。
4. `validate:site` 中「站内链接必须命中 `knownRoutes`」「俄语前缀」「上下文内链」三条的最终判定仍需 `SITE_VALIDATE_DONE` 实际输出；本报告给出的是逐条静态对照，不是断言。
5. 基线是否本身为红仍无仓库内证据（ci-baseline §4 未采集）；任何「基线红/绿」的结论必须来自运行时同一环境的逐字比对。

## 6. 本次未做的事

- 未运行任何命令，未采集任何退出码或报错文本，未自报 quality:gate 结果。
- 未修改 `HomeUseTracker.tsx`、`HomeBlocks.tsx`、`triple-threat.mdx`、`page.tsx`、两处入口页、`sitemap.ts` 或任何配置文件。
- 未新增依赖、未新增第三方服务、未改 `template-contract.json`。
