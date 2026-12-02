# 首页 `use` 事件 · 既有统计契约审计（只读）

- 任务：`task_5272f93b7b2e43bea26d`（增长策划 · 2026-12-02）
- 基准提交：`02e89dd6a800093e4134ae916183a6524d4db99e`
- 性质：只读取证。本文件不改代码、不加依赖、不接入任何新第三方服务。
- 取证范围：`package.json`、`next.config.mjs`、`wrangler.jsonc`、`src/app/layout.tsx`、`src/app/[locale]/{layout,page}.tsx`、`src/app/{de,es,pt,ru}/{layout,page}.tsx`、`src/components/site/*.tsx`、`src/config/homepage.ts`、`src/generated/homepage.ts`。

## 1. 结论

1. 站内已有自定义事件通道：自托管 Plausible（脚本 `https://plausible.shipsolo.io/js/script.js`，`data-domain="phantombladezero.live"`），全局函数 `window.plausible`。
2. 生产代码中已有两处调用该通道发送自定义事件（`ShareActions`、`ArticleFeedback`），因此**不存在“既有统计没有自定义事件 API”的阻塞点**。
3. 首页由 `src/app/[locale]/page.tsx` 渲染；`/de` `/es` `/pt` `/ru` 四个语言首页是独立路由段，渲染 `NewsHub`，不经过 `HomePage`。
4. 新增 `use` 事件只需一个 `'use client'` 组件挂在 `src/app/[locale]/page.tsx` 内，零新依赖、零新服务。

## 2. 既有统计接入点（逐文件）

### 2.1 `src/app/[locale]/layout.tsx` — `[locale]` 路由的 `<head>`

Plausible 队列桩（先建立全局函数，脚本加载前的调用进 `q` 队列）：

```tsx
<Script id="plausible-queue" strategy="beforeInteractive">
  {`window.plausible = window.plausible || function(){(window.plausible.q = window.plausible.q || []).push(arguments);};`}
</Script>
<Script
  src="https://plausible.shipsolo.io/js/script.js"
  data-domain="phantombladezero.live"
  defer
  strategy="beforeInteractive"
/>
```

同一 `<head>` 内还有：

- MoonAI 采集器：`src="https://moonai-geo.com/site-traffic.js"`、`data-site-id="6f3fd539-3a15-4dfb-bfc6-cff769db3bbf"`、`data-endpoint="https://api.moonai-geo.com/functions/v1/collect-site-traffic"`，`strategy="afterInteractive"`。注释明确其只采集 `page_path / referrer host / 设备类型 / 停留秒数`，基于 `sessionStorage`，**没有自定义事件 API**（不可作为 `use` 事件通道）。
- Google Analytics：仅当 `process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` 存在时注入 `gtag()`（`beforeInteractive`）。仓库内无 `gtag('event', …)` 调用点。
- Microsoft Clarity：仅当 `process.env.NEXT_PUBLIC_CLARITY_ID` 存在时注入（`afterInteractive`），无可编程事件调用。
- AdSense 加载器 `adsbygoogle.js`：广告投放，**不是统计**，与 `use` 事件无关。

### 2.2 `src/components/site/LocalizedNews.tsx` — `NewsLayout`（`/de` `/es` `/pt` `/ru` 的 `<html><body>`）

同一套 Plausible 队列桩与脚本，但策略为 `afterInteractive`：

```tsx
<Script id="plausible-queue" strategy="afterInteractive">
  {`window.plausible = window.plausible || function(){(window.plausible.q = window.plausible.q || []).push(arguments);};`}
</Script>
<Script src="https://plausible.shipsolo.io/js/script.js" data-domain="phantombladezero.live" defer strategy="afterInteractive" />
```

说明：即使交互发生在脚本加载前，`window.plausible` 也已被桩函数占位，调用会进队列而不会抛错。

### 2.3 现有自定义事件调用点（这就是要复用的契约）

`src/components/site/ShareActions.tsx`：

```ts
const analyticsWindow = window as Window & {
  plausible?: (event: string, options: { props: { path: string } }) => void;
};
analyticsWindow.plausible?.(
  kind === 'guide' ? 'Guide Link Copied' : 'Legends Link Copied',
  { props: { path: new URL(url).pathname } }
);
```

`src/components/site/ArticleFeedback.tsx`：

```ts
const analyticsWindow = window as Window & {
  plausible?: (event: string, options: { props: Record<string, string> }) => void;
};
analyticsWindow.plausible?.('Article Feedback', {
  props: { article: articleSlug, vote: nextVote, locale },
});
```

### 2.4 其他文件中的统计相关线索

- `src/components/site/BackToTop.tsx`、`NewsTicker.tsx`、`LegendsBoard.tsx` 等**没有**统计调用，只有业务请求（`/api/news`、`/api/legends`）。
- `package.json` 的 `dependencies` 里存在 `@vercel/analytics: ^1.5.0`；在本次读取的全部文件中未发现对它的 import。本轮不新增、也不应改用第二个统计通道。
- `wrangler.jsonc` 只有 Worker/Assets/D1/Images 绑定，无统计相关 binding 或路由。

## 3. 精确定义的调用签名

- 全局对象：`window.plausible`（可为 `undefined`；`[locale]` 布局与 `NewsLayout` 均已注入桩函数）。
- 签名（以仓库现有调用点为准）：

```ts
window.plausible?.(event: string, options?: { props?: Record<string, string> }): void
```

- 可用事件参数：`event` 为自定义事件名（现有取值 `'Guide Link Copied'`、`'Legends Link Copied'`、`'Article Feedback'`，均为 Title Case + 空格）；`options.props` 为**字符串键值对**。仓库现有类型只允许 `string` 值，`use` 事件应沿用此约束（不要把数字/布尔/对象塞进 props；需要数值时转字符串）。
- 站点标识：由脚本标签上的 `data-domain="phantombladezero.live"` 决定，调用侧不需要传 domain。
- 调用是即发即忘：现有两处均不 `await`、不读取返回值、不因此阻塞默认行为。

## 4. 首页入口路由清单

| 路由 | 源文件 | 渲染组件 | 说明 |
| --- | --- | --- | --- |
| `/` | `src/app/[locale]/page.tsx`（locale=en，`localePrefix: as-needed` 无前缀） | `HomePage` | 默认语言首页 |
| `/zh` | 同上（locale=zh） | `HomePage` | 中文首页 |
| `/de` `/es` `/pt` `/ru` | `src/app/{de,es,pt,ru}/page.tsx` → `LocalizedNews.tsx` 的 `NewsHub` | `NewsHub` | 独立路由段，**不渲染 `HomeBlocks`** |
| `locales` 中其余语言 | `src/app/[locale]/page.tsx` | `HomePage` | `generateStaticParams()` 返回 `locales.map((locale) => ({ locale }))`，权威集合在 `src/config/locale.ts`（本次未读取） |
| `/en` | `next.config.mjs`：`{ source: '/en', destination: '/', permanent: true }` | 301 | 不是入口，不必埋点 |
| `/id` `/ja` `/ko` `/fr` | `next.config.mjs`：301 到 `/` | 301 | 无内容，不必埋点 |

结论边界：**若 `use` 只按“`[locale]` 首页”计，覆盖 `/`、`/zh` 及其余 `locales`；`/de` `/es` `/pt` `/ru` 不在 `src/app/[locale]/page.tsx` 内，属本轮范围外**（要覆盖需另改 `NewsHub` 或这 4 个 `page.tsx`）。

## 5. 首页 main 的稳定 DOM 边界与选择器

`src/components/site/SiteShell.tsx` 提供的骨架：

```tsx
<div className="site-theme bg-site-surface min-h-screen" {...uiDataAttributes}>
  <a href="#main-content" …>Skip to content</a>
  <SiteHeader … />
  <PatchBar locale={locale} />
  <AdsterraTopBanner />
  <main id="main-content" tabIndex={-1}>{children}</main>
  <AdsterraContainerBanner />
  <SiteFooter … />
</div>
```

| 边界 | 选择器 | 来源 | 是否首页独有 |
| --- | --- | --- | --- |
| 主题根 | `.site-theme` | `SiteShell` | 否 |
| 主内容区 | `main#main-content[tabindex="-1"]` | `SiteShell` | 否（所有用 `SiteShell`/`PageFrame` 的页面都有） |
| 首页块栈根 | `.ui-home-stack` | `HomeBlocks` | **是** |
| 首页单个区块 | `[data-home-layout]` / `[data-home-section]` | `HomeBlocks` → `SectionFrame` | 是（仅面板类区块带） |
| 外壳预设 | `[data-shell-preset]` | `WikiShell` | 否 |
| Hero 轮播 | `div[role="region"][aria-roledescription="carousel"]` | `HeroCarousel`（`immersive`） | 否（组件可复用） |
| 首页新闻条 | `section.news-ticker`（`aria-label` 为“全球最新游戏资讯”/“Latest game news worldwide”） | `NewsTicker` | 是（当前仅首页引用） |
| 版本/核对条 | `section[aria-labelledby="patch-status-heading"]` | `PatchStatus` | 是 |
| 传奇入口 | `a[href="/legends"]` / `a[href="/zh/legends"]` | `src/app/[locale]/page.tsx` 内联 | 是 |
| 区块标题 | `h2.site-headline-lg`，序号 `§ NN` | `ui.tsx` 的 `SectionHead` | 否 |

首页 `main#main-content` 内的可交互元素（事件委托候选）：

- `a[href]`：`CtaPrimary`/`CtaSecondary`（hero CTA）、`StartCard`、`GuideCard`、`LatestGuidesBlock` 行、`hubLink`、“查看全部 N 篇资料”、`WikiSidebar` 分类链接、`PlayCard` 的 Steam 外链、`NewsTicker` 外链。
- `button`：`FaqBlock` → `FaqAccordion`（Radix `Accordion.Trigger`）、`HeroCarousel` 缩略图与前后按钮、`PlayCard` 的“加载 Steam 官方组件”。
- `summary`：`WikiSidebar` 的 `<details>` 分类折叠。
- 首页**没有**搜索框（`input[type="search"]` 只在 `/search` 的 `SiteSearch`）；首页**没有**表单提交。

推荐的事件根节点：在 `src/app/[locale]/page.tsx` 内给首页内容包一层带 `data-home-use-root` 的容器（或直接以 `.ui-home-stack` + hero 区为根），用事件委托监听 `click` 与 `keydown`（Enter/Space），只在命中 `main#main-content` 子树时发送。**不要只按 `#main-content` 埋点**——它是全站共用的。

## 6. 不影响非首页路由的依据

1. `HomeBlocks` 在本次读取范围内**只被 `src/app/[locale]/page.tsx` 引用**（`src/components/site/HomeBlocks.tsx` 仅导出 `HomeBlocks`/`HomeCtx`，根节点 `div.ui-home-stack` 因此只在该路由输出）。
2. `src/app/[locale]/page.tsx` 是 `[locale]` 段的首页 page，其它页面各自有独立 `page.tsx`；把新组件挂在该文件内部，作用域天然是首页。
3. **不能**把组件挂到 `src/app/[locale]/layout.tsx`：那是 `[locale]` 下所有路由的布局（首页、`/guides`、`/faq`、`/search`…），会污染非首页行为。
4. `PageFrame` 渲染的 `SiteShell` 页面（如 `/system-requirements`、`/about`）同样有 `main#main-content`，进一步说明选择器必须叠加首页独有标记（`.ui-home-stack` 或新的 `data-*`）。
5. `/de` `/es` `/pt` `/ru` 由 `src/app/*/page.tsx` + `NewsLayout` 渲染，**不 import `HomeBlocks`**，因此对 `[locale]` 首页的改动不会影响它们。

## 7. `use` 事件设计建议（供实现任务执行）

- 事件名：`'use'`（按变更契约字面量）。注意仓库现有事件名为 Title Case（`'Article Feedback'` 等），若评审更看重命名一致，可改用 `'Use'`；二者必须在实现中固定为常量，不可同一事件两种拼写。
- 触发时机：真实访客在首页内容区**首次**有效交互——`click` 命中 `a`/`button`/`summary`/`[role="button"]`，或聚焦元素上 `keydown` Enter/Space。只发一次（模块级 `let sent = false` 或 `useRef`），不写 `localStorage`/`sessionStorage`（每次真实页面浏览一次即可）。
- 建议 props（全部字符串，符合 §3 的 `Record<string, string>` 约束）：
  - `surface: 'home'`
  - `action: 'click' | 'key'`
  - `element: 'a' | 'button' | 'summary' | 'other'`
  - `block: '<HomeBlock id 或 type>'`（从最近 `[data-home-section]` 上溯，取不到时用 `'hero'` 之外的 `'unknown'`）
  - `href: '/guides/...'`（仅站内路径，去 query/hash；外链只取 `hostname`，不整串）
  - `locale`、`path`（`'/'` 或 `'/zh'`，与 `ShareActions` 的 `path` 用法一致）
- 禁止进 props 的内容：搜索词、邮箱、admin token、任何 cookie 值、自由文本输入。
- 调用形式：`window.plausible?.('use', { props })`，包在 `try/catch` 之外即无需 `await`；监听器用 `{ passive: true }`，绝不 `preventDefault()`，保证页面既有行为不变。
- 脚本被拦截时：桩函数仍在，调用入队后静默丢弃，不抛错、不影响交互。

## 8. 不新增依赖 / 不新增第三方服务

- 全部统计均通过 `<Script src=…>` 直连既有 CDN（`plausible.shipsolo.io`、`moonai-geo.com`、`googletagmanager.com`、`clarity.ms`），**不需要 npm 包**。
- 本轮 `package.json`、`pnpm-lock.yaml`、`wrangler.jsonc`、`next.config.mjs` 均不需要改动。
- 不引入 `@vercel/analytics`（虽已在 dependencies 中，但本次读取范围内无引用），避免出现第二条统计通道。

## 9. 未读取 / 待确认

- `src/config/locale.ts`（`locales` 权威集合）、`src/middleware.ts`（locale 白名单）、`src/config/ui.ts`（`uiDataAttributes` 的具体 `data-ui-*` 名称）不在本次读取集中；§4 的语言清单按 `generateStaticParams`、`next.config.mjs` 重定向和 `LocaleSwitcher` 注释推导，实现时以 `locales` 为准。
- `/de` `/es` `/pt` `/ru` 的语言首页由 `NewsHub` 渲染，若产品后续要求这 4 个页面也发 `use`，需要在 `NewsHub` 或这 4 个 `page.tsx` 单独接入，属本轮范围外的独立变更。
- 阻塞点评估：**无阻塞**。既有自定义事件 API 已存在且有仓库内调用先例。
