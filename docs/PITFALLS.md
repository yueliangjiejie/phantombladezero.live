# 踩坑记录 —— 用本模板建的真实站点踩过的坑

来之不易的教训，上线前先读。每条都是 症状 → 原因 → 修法。

---

## Cloudflare Workers 部署

### 内页（/guides/\*/\*）全部 404，首页正常
- **症状：** 部署后首页 200，所有 `/guides/<cat>/<slug>` 返回 404（`NoFallbackError`，`x-nextjs-cache: MISS`）。
- **原因：** guides 路由有 `revalidate`（ISR 模式）。Cloudflare Workers 没有缓存后端 → 永远 MISS → 回落到运行时渲染 → Workers 运行时无法访问文件系统 → `getAllGuides()` 返回空 → 404。
- **修法（两步缺一不可）：**
  1. `open-next.config.ts` 加 `incrementalCache: staticAssetsIncrementalCache`（把预渲染页当静态资产 serve）
  2. 所有用 `fs` 读内容的路由文件去掉 `revalidate`，保留 `dynamic = 'force-static'`
- **验证：** 部署日志里出现 `Successfully populated static assets cache`，静态资产上传数量明显增多（如 ~70 → ~170）。

### 首页侧边栏（Wiki Navigation）空白
- **症状：** 首页正常渲染，但右侧 Wiki Navigation 侧边栏空白，分类列表消失。
- **原因：** 首页 `page.tsx` 缺少 `dynamic = 'force-static'` 和 `generateStaticParams`，被 Next.js 判定为动态页在 Workers 运行时渲染；运行时 `getGuideCategories()` 读 fs 失败返回空数组。
- **修法：** `src/app/[locale]/page.tsx` 加：
  ```ts
  export const dynamic = 'force-static';
  export async function generateStaticParams() {
    return locales.map((locale) => ({ locale }));
  }
  ```
- **注：** 模板已默认包含以上两行，克隆后请勿删除。

### 多语言路由正常但页面上没有切换入口
- **症状：** `/ja/guides/*` 等路由全 200，hreflang 标签也有，但用户看不到语言切换按钮。
- **原因：** 模板曾未内置 LocaleSwitcher 组件。
- **修法：** `src/config/locale/index.ts` 中 `locales` 数组加入目标语言，SiteShell 会自动显示 🌐 LANG 下拉菜单（`locales.length > 1` 时出现）。

### 站点"以为是多语言"，其实悄悄是 en-only
- **症状：** 内容明明翻译了（`content/guides/**/*.es.mdx` 一堆），但线上只有英文，`/es/*` 404；
  或者反过来 `/es/*` 有页面，可 `<title>`/description 全是英文。**两种都不报错**，全靠人眼发现。
- **原因：** 多语言的开关是 `src/config/locale/index.ts` 的 `locales`，它跟内容、跟 message bundle
  是三份独立的东西：
  1. `locales` 漏了 `es` → `*.es.mdx` 永远不进路由（若该篇没有英文兄弟文件，这篇**整个消失**）；
  2. `locales` 有 `es` 但缺 `messages/es/common.json` → `loadMessages()` 静默回落英文，
     于是西语 URL + 西语 hreflang 配英文标题。
- **修法（模板已内置，会在构建期硬失败）：** `src/config/locale/wiring.ts` 的 `assertI18nWiring()`
  在内容扫描时同时校验上面两条，报错会列出具体文件名和该改哪里。**默认就是多语言**——
  `locales` 的模板占位值带 `// scaffold-default:en-only` 标记，`pnpm validate:site` 会 grep 它，
  漏改会直接卡住；真要做 en-only 站也得**显式删掉**这行标记。
- **加语言只改一处：** `SUPPORTED_LOCALES`（语言名 + 文件名后缀识别）与 `locales`（本站启用哪些）
  都在 `src/config/locale/index.ts`。语言名、内容后缀、docs 语言菜单、`zh-CN→zh` 折叠全部从这里派生
  ——**别再在组件或内容层另开一份清单**（历史上曾有 4 份，docs 侧边栏因此给 en-only 站显示"简体中文"）。

### 切到非默认语种后，点任何导航/页脚链接就被踢回英文
- **症状：** `/pt`（等）首页正常，但点 nav、页脚、卡片、面包屑任一链接，URL 丢掉 `/pt` 前缀回到英文版。en-only 站点看不出来，多语言站必中。
- **原因：** 站点组件用了 `next/link` 的 `Link` 配绝对 href（`/guides`、`item.href`），不会带当前 locale 前缀。`localePrefix: 'as-needed'` 只有用 next-intl 自己的 locale-aware `Link` 才会自动补前缀。
- **修法：** 站内链接一律用 `import { Link } from '@/core/i18n/navigation'`，**不要**用 `next/link`。外链（http、mailto）会经 `isLocalizableHref` 原样透传，安全。已在 SiteShell / MobileNav / WikiSidebar / ui 修好——新增站点组件时沿用此约定。语言切换器是例外（见 LocaleSwitcher，path-aware）。

---

## 统计分析（Analytics）

### Google Analytics 静默少报
- **症状：** GA 装了，但 pageview / event 进得很少甚至没有，尤其是快速导航时。
- **原因：** gtag 脚本用 `strategy="afterInteractive"` 加在 `<body>` 末尾。快速加载时，
  首次 pageview 可能在脚本晚加载之前就触发（或没被它捕获）。
- **修法：** 在 `<head>` 里用 `strategy="beforeInteractive"` 加载 GA。`src/app/layout.tsx`
  里已经这么做了，别再挪回去。

### Analytics ID 没文档化，于是没人去配
- **修法：** `.env.example` 已记录 `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID`、
  `NEXT_PUBLIC_PLAUSIBLE_ID`、`NEXT_PUBLIC_CLARITY_ID`。每个脚本只在对应 ID 设置时才加载，
  所以留空是安全的。这些值是公开的。页面是 `force-static`，Next 在 `next build` 时把
  `NEXT_PUBLIC_*` 写进预渲染 HTML。Cloudflare 面板或 wrangler `vars` 只在 Worker
  运行时生效，改它们不会让已经生成的页面带上脚本。生产构建从 `.env.production`
  读取，部署工作流 `.github/workflows/deploy.yml` 也显式传入同一个
  `NEXT_PUBLIC_CLARITY_ID`。两处要保持一致。

---

## Cloudflare / 部署

### 本地 secrets 泄漏或 wrangler 报错
- **修法：** 真正的生产 secrets 放 Cloudflare 面板，绝不进仓库。
- **`.dev.vars` 已被 gitignore**：需要 `pnpm cf:preview` 时在仓库根目录自己建这个文件，
  内容只需一行 `NEXTJS_ENV=development`。**不要**往里面写真实 secret，生产环境用
  Cloudflare 面板。gitignore 对未跟踪文件生效，所以这个文件默认不会被 commit。

### 别在改动中途手动 `cf:deploy`
- 部署方式是 **push → GitHub → Cloudflare 自动构建**。手动 `pnpm cf:deploy` 会和 CI 构建抢跑。
  改动真正就绪了再 push。

---

## 设计 —— 适用于任何深色游戏主题（尤其是 Pixel HUD 预置）

### 像素字体毁掉可读性和 SEO
- **症状：** 正文用 8-bit 字体（Press Start 2P、Silkscreen…）成段时读不了；跳出率上升、排名下降。
- **原因：** 把「像素主题」错当成「像素字形」。
- **修法：** **像素感来自边框 / 硬阴影 / 斜角，而不是字体。** 用圆润、粗、可读的字面
  （预置用 **Fredoka 700** 做 display + body），像素/窄体字（如果有）只留给极小的大写
  eyebrow，**绝不用于正文**。见 `docs/THEMES.md` 的 pixel 预置。

### 表面层级太接近 → 没有层次
- **症状：** 卡片融进页面背景，整体看上去很平。
- **原因：** 相邻的 `--site-surface-*` 层级明度太接近（早期某版到处铺满高饱和红，吃光了对比）。
- **修法：** 让 surface 阶梯明显分级（预置六级走 `#141110 → #463A31`）。别把某个 accent 色铺满大面积。

### 深红按钮压在深红横幅上 = 一坨红
- **修法：** 让 `--site-crimson`（按钮/横幅）和 `--site-red`（警告/削弱，珊瑚色调）**保持区分**。
  品牌红 ≠ 警告红。

### 柔和/模糊阴影读不出「像素」感
- **修法：** 所有像素阴影都是零模糊的硬偏移（`4px 4px 0 0 var(--ink)`），烘进 `.px-*` 工具类。
  像素主题里**永远不要**用模糊。

### `clip-path` 阶梯角在移动端会崩
- **症状：** 内容被裁切/溢出，小屏布局错乱。
- **修法：** `.px-corner` 只用于 accent/hero 元素，不要全站铺。

### 页面里散落裸 hex 颜色
- **修法：** 每个颜色都必须是 `tokens.css` / 主题预置里的 token。页面/组件标记里不许有裸 hex——
  否则下次换主题会漏掉它。

### 字重 / CLS
- **修法：** 用 `next/font` 加载字体（自托管、`display: 'swap'`）——见 `fonts.ts`。别用 CDN
  `<link>` 拉字体，那会重新引入布局抖动。

### 装饰性动效忽略了 reduced-motion
- **修法：** 所有 sprite/闪烁/按压动画都在 `pixel-utils.css` 里用
  `@media (prefers-reduced-motion: reduce)` 收口。保持这样。

### 部署把 main 的成果从线上抹掉（11-07 事故）
- **症状：** 线上缺了 main 已合入的功能（support FAQ、robots 屏蔽清单、四语言页、统计脚本……），且每次新部署后"又没了"。查 main 分支一切正常。
- **原因：** 部署发自一个停在 10-31 的旧分支 + 未提交工作区（本仓库是多人多 worktree 协作，`~/Projects/pbz-wiki` 检出 main）。`opennextjs-cloudflare deploy` 构建"当前目录的现状"，不校验它是否包含主干最新提交——落后 30+ 个提交照样部署成功。
- **修法：** `scripts/preflight-deploy.mjs` 已接入 `cf:deploy`/`cf:upload`（package.json 里 && 链首）。两条硬规则：①HEAD 必须包含本地 `main` 与 `origin/main`（本地那条覆盖另一 worktree 已提交未推送的场景）；②工作区必须干净。紧急通道 `DEPLOY_ALLOW_DIRTY=1 pnpm cf:deploy`（仅限 commit 被阻塞等特殊情况，事后必须补提交）。
- **同类陷阱（同日踩到）：** 3way 文本合并无冲突 ≠ 语义无冲突。旧修复「未发布语言 308 回英文」在 main 发布 de/es/pt/ru 四语言后变成了反向破坏（把真实内容挡在门外）。合并旧工作区增量后，逐条核对旧规则的前提是否还成立。
- **验证：** 部署日志开头有 `✓ 部署前置检查通过`（含分支、领先/落后、脏文件数）；故意落后时输出缺失提交清单并退出 1。

### 静默缓存包装改了 name，部署后 guide 内页全 404
- **症状：** 把 staticAssetsIncrementalCache 包一层静默 set() 后部署，错误日志确实归零，但 `/guides/**/*` 预渲染页 404。
- **原因：** 部署时的 populate 步骤（populate-cache.js）按 override 的 `name` **精确匹配** `'cf-static-assets-incremental-cache'` 才把 `.open-next/cache` 拷进静态资产；改名后落进 default 分支（"does not need populating"），缓存资产没上传。
- **修法：** 包装可以，`name` 必须原样保留（open-next.config.ts 有注释锁定）。验证要点：部署日志出现 `Successfully populated static assets cache`，且抽查一个 guide 内页 200。

---

## 部署（CI / Cloudflare Workers）

### GHA 部署"看起来成功"但整站已坏（2026-11-22 事故）

- **症状：** GitHub Actions 绿勾，`wrangler deploy` 退出码 0，版本号也更新了；但线上所有内容路由
  404/500，`x-nextjs-cache: MISS` + `x-nextjs-prerender: 1`，要求 `sitemap.xml` 又回到 500。
  「可用部署」显示新版本 100% 流量，线上却是坏的。
- **原因：** wrangler 成功 ≠ 发出去的内容健康。OpenNext 部署时本应把 ~249 个预渲染 `.cache` 文件
  作为静态资产上传（日志里是 `Successfully populated static assets cache` + `cdn-cgi/_next_cache/…`
  清单）。GHA 干净 runner 上这套资产在构建产物里不完整/未全量上传，运行时拿不到成品缓存 →
  回落运行时渲染 → Workers 运行时无文件系统 → 全灭。与"guides 全部 404"是同源问题。
- **修法（三层保险，2026-11-22 起部署默认携带）：**
  1. `scripts/postdeploy-smoke.mjs`：部署后探 7 项（sitemap 含 ≥100 URL、`/guides` 计数 >0、
     三种语言的详情页、首页无 bauval/adsterra、contact 页 noindex）。任何一项连续 ~2 分钟不绿 →
     CI 失败，不再是"静默成功"。
  2. `.github/workflows/deploy.yml`：部署前快照当前活跃版本（`wrangler versions list`），
     探针失败时自动 `wrangler versions deploy <上一版本> --percentage 100` 回滚；抓不到上一版本
     就在日志里打印手动回滚命令。CI 仍旧红——红是有意的。
  3. 本条目。下次会话读到这里就知道：GHA 绿勾不等于线上健康，看 smoke 结果才算数。
- **手动回滚命令（已验证可用）：**
  ```bash
  npx wrangler versions list
  npx wrangler versions deploy <上一版本完整ID> --percentage 100
  ```
  （注意：配置里没有 `[env.production]`，Worker 名就是默认的 `pbz-wiki`，不要加 `--env production`，
  否则会请求不存在的 `pbz-wiki-production`。）
- **教训的教训：** 这次事故是"护栏在错误的一侧"——守卫（preflight-deploy）只检查分支/工作树干不干净，
  管不了部署产物本身是否健康。以后评估任何"守卫"都要问：它检查的是输入，还是输出？
