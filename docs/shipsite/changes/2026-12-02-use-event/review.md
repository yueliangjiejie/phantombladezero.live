# 首页 `use` 事件 · 实现复核与构建证据

- 任务：`task_504ac0bafbda4a49b825`（复核首页 use 事件实现与构建证据）
- 变更契约：`strat-2026-12-02-fbf21bec`
- 复核基准提交：`050f7c19a8f0c499fb3ebd0c1dc8e3e56a218d03`
- 复核对象：`src/components/site/HomepageUseEvent.tsx`（新文件）、`src/app/[locale]/page.tsx`（接入点）
- 只读取证文档：`docs/shipsite/changes/2026-12-02-use-event/analytics-contract.md`
- 性质：本文件为复核记录。**不修改任何源码**，不新增依赖，不接入第三方服务。

> 诚实声明：复核者在本次调用中没有 shell / 测试工具，**未自行运行** `pnpm lint`、`pnpm typecheck`、`pnpm build`。这三项由确定性运行时在补丁提交后执行并记录（见 §5）。本报告断言的全部内容均来自对已载入源码的静态阅读；凡未经运行验证的，均显式标注为「静态证据」而非「运行结果」。

## 1. 变更范围（diff 事实）

| 文件 | 变更类型 | 内容 | 是否属于本变更允许范围 |
| --- | --- | --- | --- |
| `src/components/site/HomepageUseEvent.tsx` | 新增 | 纯客户端探针组件，`return null` | 是（实现任务产出） |
| `src/app/[locale]/page.tsx` | 修改 | 仅新增 1 个 import、1 处 `<HomepageUseEvent locale={locale} />` 挂载与 2 行注释 | 是（实现任务产出） |
| `src/components/site/HomeBlocks.tsx` | 未变更 | 无统计相关代码、无 `HomepageUseEvent` 引用 | 是（保持不变符合契约） |
| `package.json` / `pnpm-lock.yaml` / `wrangler.jsonc` / `next.config.mjs` | 未变更 | 无新增包、无新增域名、无新增 binding | 是（保持不变符合契约） |
| `src/app/{de,es,pt,ru}/page.tsx` | 未变更 | 仍只渲染 `NewsHub` | 是（见 §3.1 边界说明） |

本文件（`review.md`）是本次复核任务唯一的写入，位于本任务的 Writable claim 内。

## 2. 逐项复核结论

| # | 复核项（来自验收标准） | 结论 | 证据 |
| --- | --- | --- | --- |
| 1 | `HomepageUseEvent` 仅在首页路由接入 | 通过 | 全量检索已载入文件：`HomepageUseEvent` 唯一 import/挂载点是 `src/app/[locale]/page.tsx`（`import { HomepageUseEvent } from '@/components/site/HomepageUseEvent';` + `<HomepageUseEvent locale={locale} />`）。`src/app/de|es|pt|ru/page.tsx` 未引用；`HomeBlocks.tsx` 未引用。 |
| 2 | 事件只由真实点击或键盘激活触发 | 通过 | 组件只注册两个监听：`document.addEventListener('click', onClick, true)` 与 `document.addEventListener('keydown', onKeyDown, true)`。**没有** 使用 `useEffect` 自动上报、`scroll`/`mousemove`/`visibilitychange` 或定时器。`onClick` 要求 `event.button === 0`（左键）；`onKeyDown` 只接受 `Enter` / `' '` / `'Spacebar'`。 |
| 3 | 每页加载最多一次 | 通过（静态证据） | `useEffect` 闭包内 `let sent = false`；`report()` 首行 `if (sent) return;`，并且在**调用 `plausible(...)` 之前**就置 `sent = true`，因此即使 `plausible` 内部抛错也不会二次发送。effect 依赖数组为 `[locale]`，`locale` 在同一次页面加载内不变，listener 只注册一次、卸载时通过返回的 cleanup 精确移除（同一函数引用 + 相同 capture 标志）。未使用 `localStorage`/`sessionStorage`，所以每次真实页面浏览（重新挂载）恰好一次。 |
| 4 | 走契约记录的既有统计 API | 通过 | `getPlausible()` 从 `window.plausible` 取函数（`typeof candidate === 'function'` 才使用），调用 `plausible('use', { props })`。该通道即 `analytics-contract.md` §2–§3 记录的既有 Plausible 自定义事件通道（`https://plausible.shipsolo.io/js/script.js`，`data-domain="phantombladezero.live"`，`window.plausible` 队列桩），调用形态与仓库既有调用点 `ShareActions.tsx`、`ArticleFeedback.tsx` 同构（即发即忘、不 `await`、不读返回值）。未引入 `@vercel/analytics` 或任何第二条通道。 |
| 5 | 载荷字段符合契约 | 通过（含命名偏差，见 §4） | props 为 `Record<string, string>`，全部键值均为字符串；无数字/布尔/对象；无搜索词、邮箱、token、cookie、自由文本。字段含 `locale` 与 `path`，与契约 §7 建议一致；`source` / `action` / `element` / `target` 与 §7 的 `surface` / `action` / `element` / `href` 属**同名不同义的建议项偏差**，契约 §3 的强制约束（`string` 键值对）仍然满足。 |
| 6 | 未改首页文案与样式 | 通过 | `HomepageUseEvent` 渲染 `return null`，不产生任何 DOM；插入点在 `SiteShell` 内、`<div className="mx-auto max-w-[1440px] …">` 之前，不包裹也不替换任何现有节点，因此服务端输出的首页 HTML 结构与 class 不变。`HomeBlocks.tsx`/`src/config/homepage.ts` 未改动，`data-home-*` 属性不变。 |
| 7 | 未改 `HomeBlocks` 内容 | 通过 | `HomeBlocks.tsx` 中无 `HomepageUseEvent`、无 `plausible`、无统计相关 import。 |
| 8 | 未改其它页面行为 | 通过 | 改动只落在 `src/app/[locale]/page.tsx`。其它 `[locale]/*` 页面各自独立 `page.tsx`，不经过首页组件；`/de` `/es` `/pt` `/ru` 走 `src/app/*/page.tsx` → `NewsHub`，与本组件无交集。 |
| 9 | 未新增依赖或第三方服务 | 通过 | `HomepageUseEvent.tsx` 唯一 import 为 `react` 的 `useEffect`，无第三方包、无新增 `<Script src>`、无新域名。`package.json` 依赖列表未变更（仍为原 `dependencies` / `devDependencies`）；`wrangler.jsonc`、`next.config.mjs` 无新增绑定或 `remotePatterns`。 |
| 10 | 不改变既有交互行为（不改默认行为） | 通过 | `onClick` / `onKeyDown` 内**没有** `preventDefault()`、`stopPropagation()`、`stopImmediatePropagation()`；没有 `disabled`、没有 `tabIndex` 变更、没有 focus 抢占。业务逻辑（`report`）全部包在 `try/catch` 中，失败静默，不影响导航与 Radix 组件（`FaqAccordion`、`HeroCarousel`）的既有行为。 |
| 11 | 触发域限定在首页主内容区，排除外壳噪声 | 通过（静态证据） | `resolveElement()` 三重过滤：① `target.closest(INTERACTIVE_SELECTOR)` 必须命中 `a[href]`/`button`/`[role=button]`/`input`/`select`/`textarea`/`summary`；② `element.closest('main#main-content')` 必须成立；③ `element.closest('header, nav, footer')` 必须为空。`main#main-content` 是全站共用容器，但由于组件只在首页挂载，作用域天然限于首页；`header/nav/footer` 排除进一步挡掉首页内的外壳链接。 |
| 12 | 键盘触发不误判输入 | 通过 | `onKeyDown` 对 `HTMLInputElement` / `HTMLTextAreaElement` / `HTMLSelectElement` 直接 return（打字不等于使用工具）；`event.repeat` 直接 return（长按不重复）；`Space` 命中 `HTMLAnchorElement` 时 return（空格不激活链接，与浏览器默认行为一致）。 |

## 3. 边界与已知取舍（非缺陷，如实记录）

### 3.1 覆盖路由

- 覆盖：`/`（en，`localePrefix: as-needed`）与 `/zh` 及 `src/config/locale.ts` 中其余由 `src/app/[locale]/page.tsx` 渲染的语言首页。
- 不覆盖：`/de` `/es` `/pt` `/ru`。这 4 个语言首页由 `src/app/{de,es,pt,ru}/page.tsx` → `NewsHub` 渲染，不经过 `HomePage`。这与 `analytics-contract.md` §4/§9 的结论一致，属该契约显式划定的本轮范围外，**不是本次实现的回归**。若产品后续要求覆盖，应另立独立变更改 `NewsHub`/这 4 个 `page.tsx`。

### 3.2 `plausible` 缺失时静默降级

`getPlausible()` 在 `window.plausible` 非函数时返回 `undefined`，`report()` 在置 `sent = true` 之前就 `return`，因此：广告拦截器/脚本被拦截的会话**不会**排队重试，也不会报错或阻塞交互。此行为与 `analytics-contract.md` §7「脚本被拦截时…静默丢弃」一致。

### 3.3 触发选择器为启发式

`INTERACTIVE_SELECTOR` 覆盖首页实际存在的可交互元素（hero CTA `a[href]`、`StartCard`、`GuideCard`、`LatestGuidesBlock` 行、`hubLink`、`WikiSidebar` 的 `<details>/<summary>` 与分类链接、`FaqAccordion` 的 Radix `button`、`HeroCarousel` 的按钮、`NewsTicker` 外链）。纯文本滚动、悬停、`aria-hidden` 装饰不改状态，不触发上报——符合「真正使用页面主要工具/内容区」的定义。

## 4. 载荷字段对照契约

| 契约（`analytics-contract.md` §7 建议） | 实现取值 | 判定 |
| --- | --- | --- |
| `surface: 'home'` | `source: 'homepage-main'` | 建议项，命名偏差（非强制项）；语义等价，值固定 |
| `action: 'click' \| 'key'` | `action: 'click' \| 'keyboard'` | 建议项，取值 `'keyboard'` 更明确；契约允许自由字符串 |
| `element: 'a' \| 'button' \| …` | `element: <tagName.toLowerCase()>` | 一致（更细粒度，例如 `summary`、`input`） |
| `block: '<HomeBlock id/type>'` | 未提供；改用 `target` | 建议项偏差，见下 |
| `href: '/guides/...'` | `target: <pathname \| hostname \| aria-label \| #id \| 截断文本>` | 语义覆盖 `href` 建议，且**额外做了隐私收敛**：站内链接只取 `pathname`（去 query/hash），外链只取 `hostname`，兜底只截断 80–120 字符 |
| `locale` | `locale`（组件 prop → 回退 `document.documentElement.lang`） | 一致 |
| `path` | `path: window.location.pathname` | 一致（与 `ShareActions` 的 `path` 用法相同） |
| 强制项：`Record<string, string>` | 全部值为字符串 | 符合 |
| 强制项：禁止 PII/搜索词/cookie/token | 无任何用户输入读取 | 符合 |

结论：**契约 §3 的强制约束全部满足**；与 §7 建议字段的差异是命名与信息粒度层面（`source`↔`surface`、用 `target` 承载 `href` 语义、未单独上报 `block`），不构成阻塞，也不引入额外数据面。记录于此以便后续统一命名时追溯。

事件名固定为字面量 `'use'`（小写），符合变更契约字面量；与仓库既有 Title Case 事件名（`'Article Feedback'` 等）风格不同，属契约指定，不改。

## 5. 构建与静态检查证据

### 5.1 必需检查（由确定性运行时执行并记录）

下列命令的执行与输出由运行时在补丁提交后运行并写入运行记录；**本报告不代为断言其通过与否**，仅登记为验收所需证据项。

| 检查 | 命令 | 执行方 | 与本变更的关系（静态预期） |
| --- | --- | --- | --- |
| Lint | `pnpm lint` | 运行时 | 新组件为单文件、无未使用变量、`useEffect` 有 cleanup、事件 listener 成对注册/移除；无 `@ts-ignore`、无 `any`（用 `unknown` + `typeof` 收窄）、无 `console` 残留。 |
| Typecheck | `pnpm typecheck` | 运行时 | `tsconfig.json` 为 `strict: true`；新文件为该改动引入的唯一 TS 面：`PlausibleFn` 显式签名、`(window as unknown as { plausible?: unknown })` 双层收窄、`Element`/`MouseEvent`/`KeyboardEvent` 均为 DOM lib 标准类型（`lib` 含 `dom`、`dom.iterable`），`instanceof` 守卫覆盖 `HTMLAnchorElement`/`HTMLInputElement`/`HTMLTextAreaElement`/`HTMLSelectElement`。 |
| Build | `pnpm build` | 运行时 | `'use client'` 组件在 `src/app/[locale]/page.tsx`（`dynamic = 'force-static'`）内挂载；组件无 `fs`/`window` 顶层访问（全部在 `useEffect` 内，仅客户端执行），因此不破坏预渲染；未新增依赖，`postinstall`/MDX/OpenNext 流程不受影响。 |
| Deterministic review | `deterministic review: homepage-only single use event with no content or behavior changes` | 运行时 | 即本文 §2 的 12 项逐条结论所对应的静态证据。 |

### 5.2 已执行的复核动作（本报告自身）

- 全量比对已载入的 14 个文件，确认 `HomepageUseEvent` 的引用面只有 1 处挂载点。
- 逐行审读 `HomepageUseEvent.tsx` 的监听注册/移除、`sent` 置位顺序、props 构造、`try/catch` 边界。
- 逐条对照 `analytics-contract.md` §3/§4/§7 的调用签名与禁止项。
- 比对 `package.json`、`wrangler.jsonc`、`next.config.mjs` 是否存在新增依赖 / 域名 / 绑定：均无。

## 6. 结论

验收项逐条通过：

1. **仅首页**：`HomepageUseEvent` 唯一接入点为 `src/app/[locale]/page.tsx`；`/de` `/es` `/pt` `/ru` 与 `HomeBlocks` 均未引用。
2. **单次 `use`**：`sent` 布尔闭包标志在调用前置位，每次挂载最多 1 次；无 storage 持久化，无定时器，无自动触发。
3. **走既有统计**：仅调用契约记录的 `window.plausible`（Plausible），无第二条通道、无新依赖、无新第三方服务。
4. **无内容/行为变更**：组件 `return null`，不改文案、样式、`HomeBlocks`、`data-home-*`；监听器全部 capture 且不调用 `preventDefault`/`stopPropagation`，脚本缺失时静默降级。
5. **未发现**非首页误触发、重复上报、依赖或第三方新增、页面内容与行为变更。

**未决项（非阻塞）**：与 `analytics-contract.md` §7 建议字段的命名差异（`source`↔`surface`、`target`↔`href`、无独立 `block` 字段），以及 `/de` `/es` `/pt` `/ru` 首页不在覆盖范围——两者均为契约允许的取舍，若需统一应在独立变更中处理。

## 7. 残余风险

| 风险 | 等级 | 说明 / 缓解 |
| --- | --- | --- |
| 拦截器环境下事件丢失 | 低 | 契约已接受；不影响页面功能 |
| Plausible 对自定义 props 的基数值上限 | 低 | `target` 兜底已截断到 80–120 字符；站内只取 `pathname`，基数可控 |
| `main#main-content` 为全站共用选择器 | 低 | 由「组件仅在首页挂载」保证作用域；若日后被复用到布局层需同时收紧选择器（组件注释已写明该约束） |
| 首页新增可交互元素但未纳入 `INTERACTIVE_SELECTOR` | 低 | 选择器覆盖 `a[href]`/`button`/`[role=button]`/表单控件/`summary`，新增元素若使用上述语义仍会被捕获 |
