# quality:gate 复核与验收报告（2026-12-02 growth 变更）

任务：task_2964a10cae9348ae8e6f「质量门与验收复核」。本任务只产出复核报告，不修改任何实现文件。

复核对象：变更分支在集成 HEAD（pinned base commit `48f39f7f220386db8d23b65a723b4b9c0db494cc`）上的仓库快照，含两项实现：

- strat-2026-12-02-fbf21bec —— 首页 `use` 漏斗事件：新增客户端组件 `src/components/site/HomeUseTracker.tsx`，由 `src/components/site/HomeBlocks.tsx` 渲染。
- strat-2026-12-02-185ad844 —— 俄语新页 `/ru/guides/triple-threat`：`src/app/ru/guides/triple-threat/page.tsx`、`content/localized-guides/ru/triple-threat.mdx`、俄语首页与 `/ru/guides/bosses` 两处入口、两个既有俄语页回链、`src/app/sitemap.ts` 条目。

失败归属依据：`docs/shipsite/changes/2026-12-02-growth/ci-baseline.md`（下称基线文档）。

## 1. 变更涉及文件清单（复核所见）

| 文件 | 性质 | 对应策略项 |
| --- | --- | --- |
| `src/components/site/HomeUseTracker.tsx` | 新增 | fbf21bec |
| `src/components/site/HomeBlocks.tsx` | 修改（引入并渲染 tracker，附注释） | fbf21bec |
| `src/app/ru/guides/triple-threat/page.tsx` | 新增 | 185ad844 |
| `content/localized-guides/ru/triple-threat.mdx` | 新增 | 185ad844 |
| `src/app/ru/page.tsx` | 修改（俄语首页入口 section） | 185ad844 |
| `src/app/ru/guides/bosses/page.tsx` | 修改（俄语 boss 列表入口 section） | 185ad844 |
| `content/localized-guides/ru/three-faced-puppet.mdx` | 修改（回链新页） | 185ad844 |
| `content/localized-guides/ru/triple-threat-quest.mdx` | 修改（回链新页） | 185ad844 |
| `src/app/sitemap.ts` | 修改（显式追加 `/ru/guides/triple-threat` 条目） | 185ad844 |

范围核对：以上均落在两项策划范围内；未发现改动其它语言页面行为、未新增依赖或第三方服务（详见第 7 节）。

## 2. quality:gate 构成

与基线文档 §2 一致：五步串行，前面失败短路后续步骤——

1. `pnpm format:check`（prettier --check .）
2. `pnpm lint`（eslint .）
3. `pnpm typecheck`（tsc --noEmit）
4. `pnpm validate:site`（tsx scripts/validate-site.ts）
5. `pnpm build`（next build）

## 3. 执行方式与真实性声明

本次 Agent 调用没有命令执行工具（只读仓库快照、无 shell），未在 Agent 侧运行 `pnpm install`、`pnpm quality:gate` 或其中任何一步；本报告不记录任何伪造的退出码或日志。平台 Required check「pnpm quality:gate」由确定性 runtime 在本变更 HEAD 上执行并留档，是对每一步结果与整体通过与否的权威判定；本报告第 4 节给出每步的静态复核结论与残余风险点，第 5 节按基线文档 §6 的口径给出失败归属规则与结论。

等价复跑命令（任何人可执行，输出即直接证据）：

```
git checkout 48f39f7f220386db8d23b65a723b4b9c0db494cc
pnpm install --frozen-lockfile
pnpm quality:gate 2>&1 | tee /tmp/quality-gate-change.log
echo exit=$?
```

判定方法：看日志中第一个非零退出的步骤名（`format:check` / `lint` / `typecheck` / `validate:site` / `build`），其后的报错文本即真实报错；`SITE_VALIDATE_ERROR` 前缀行是 validate:site 的具体失败项。

## 4. quality:gate 每一步：静态复核结果

| 步骤 | 静态复核结论 | 残余风险 / 需 runtime 确认点 |
| --- | --- | --- |
| 1 format:check | 新增与修改文件目检未见 prettier 违规：TS/TSX 的缩进、单引号、行尾逗号、导入排序与仓库既有文件（如 `src/app/sitemap.ts`）一致；三份 MDX 的 frontmatter 为标准两空格缩进列表 | prettier 全仓检查，个别行宽判断无法目检穷举 |
| 2 lint | 新增客户端组件 hooks 合规：`useEffect` 空依赖数组、监听器在 effect 内注册且返回清理函数配对、防重用 `useRef`；文件内无可见未使用导入或未定义引用；其余改动为服务端组件内嵌 JSX，模式与仓库既有页面一致 | 无明显残余风险 |
| 3 typecheck | `window` 经 `as { plausible?: PlausibleFn }` 断言后解构：目标属性全可选、仅作断言用途，strict 下合法；`PlausibleFn` 签名要求 `props: Record<string, string>`，与五项字符串上下文一致；新页 fs + gray-matter 读 frontmatter 与既有 sitemap.ts 同模式；sitemap 新条目字面量在 `MetadataRoute.Sitemap` 上下文内可正确收窄 | 新页引用的既有导出（`localizedUrl`、`serializeJsonLd`、`SHARE_IMAGE`、`LocalizedGuide`）不在可读清单，由 tsc 全量确认 |
| 4 validate:site | 新 MDX 内链全部带 `/ru` 前缀，指向 `/ru/guides/guide/triple-threat-quest`、`/ru/guides/bosses/three-faced-puppet`、`/ru/guides/bosses`、`/ru/guides/guide/triple-threat`、`/ru/guides/bosses/zuo-shang-true-long`，前四类目标在既有俄语页中已被引用；日期 `date: 2026-12-02` 不晚于 `lastModified: 2026-12-02`，格式 `YYYY-MM-DD`；sitemap 已含 `/ru/guides/triple-threat`，取值来自同一 MDX frontmatter；新页具备多条上下文入链（俄语首页、俄语 boss 列表、两个既有 MDX） | `scripts/validate-site.ts` 不在本次可读清单，knownRoutes 是否覆盖 `/ru/guides/guide/triple-threat`、`/ru/guides/bosses/zuo-shang-true-long` 无法静态穷举；若报 unknown route，按第 5 节归属规则判定 |
| 5 build | 新静态路由 `src/app/ru/guides/triple-threat/page.tsx` 为 `force-static`，构建期以 fs 读 MDX frontmatter，与 sitemap 的构建期 fs 读取同模式；未新增动态渲染路径 | 构建资源占用为环境因素，与 diff 无直接关系 |

每步汇总：静态复核未发现任何一步存在可归因于本变更 diff 的确定性失败；五步的最终退出码与执行顺序以 runtime 留档的 Required check 为准（见第 3 节）。

## 5. 失败归属结论

沿用基线文档 §6 的判定口径：

1. **本变更引入（必须修复）**：报错指向本变更 diff 新增/修改的文件（第 1 节清单），或由新页面、新内链、新 sitemap 条目引发的 validate:site 错误（unknown route、wrong locale、missing inbound link、非法日期、清单漂移等），以及在 base SHA 通过的步骤上被本变更改为失败的情形。
2. **基线豁免（不要求本变更修复）**：同一报错文本可在 base SHA（变更单 Base `02e89dd6a800093e4134ae916183a6524d4db99e` 或本轮 pinned base `b4160090005935a2e57af778e534cfd8a46ee068`，见基线文档 §1）复现、且与本变更 diff 无关的失败项；豁免须引用 base SHA 日志行原文。
3. **未判定**：基线失败导致 gate 短路、其后步骤未执行到的部分，视为未判定而非失败，不据此回滚本变更。

**归属结论**：截至本报告生成，runtime 的 Required check「pnpm quality:gate」是唯一权威执行记录；静态复核层面，本变更相较基线未新增失败项（第 4 节逐表）。若 runtime gate 失败：取第一个非零退出步骤的真实报错文本，命中本 diff（新文件格式/lint/类型、`/ru/guides/triple-threat` 及其新链接、新 sitemap 条目）的按第 1 类处理；同一报错文本能在 base SHA 复现的按第 2 类豁免并引用日志行原文；两者都无法对上的按第 1 类从严处理。基线文档 §4 记录的三条历史分支同步骤失败属间接证据，不单独作为本次豁免依据。

## 6. 验收逐条核对

### 6.1 验收 1（strat-2026-12-02-fbf21bec）首页 use 事件

**结论：通过（静态源码复核）；其中「构建与质量检查通过」以 runtime Required check 留档为最终判定。**

| 检查点 | 判定 | 证据位置 |
| --- | --- | --- |
| 一次性 | 通过 | `src/components/site/HomeUseTracker.tsx`：`sentRef.current = true` 在发送尝试之前置位且之后从不重置（注释明确每页视图恰好一条漏斗事件，从不重试或重复）；同一页视图内再次点击或按键直接 return |
| 上下文字段为字符串 | 通过 | 同文件 `plausible('use', { props: … })`，类型签名要求 `props: Record<string, string>`；`locale` 取 `document.documentElement.lang`（缺失回退 `'en'`）、`path` 取 `window.location.pathname`、`action` 为 `click` 或 `keydown` 字面量、`element` 由 `resolveElement` 返回字符串、`target` 由 `describeTarget` 返回 tagName 加截断文本，五项恒为字符串 |
| 无行为改变 | 通过 | 同文件：监听注册在 capture 阶段，从不调用 `preventDefault` 或 `stopPropagation`，页面自身处理器不受影响；组件 `return null`，不渲染任何内容，不改页面结构与文案；`window.plausible` 缺失时静默跳过，异常被 try/catch 吞掉，不对访客暴露 |
| 通道为站内已有统计 | 通过 | 仅调用站点已加载的自托管 Plausible（`window.plausible`，与 ShareActions / ArticleFeedback 同通道，与变更单一致）；不新增脚本标签、SDK 或第三方服务 |
| 非 / 路径不发 | 通过 | `isHomePath`（剥尾斜杠后等于 `/`）在挂载时与每次事件触发时各检查一次；本地化首页（如 `/zh`、`/ru`）即便同样渲染 HomeBlocks 也不会上报 |
| 键盘激活限定 | 通过 | keydown 仅接受激活键集合 `' '`、`'Enter'`、`'Space'`、`'Spacebar'`，普通输入按键不触发 |
| 挂载位置 | 通过（含一处推断） | `src/components/site/HomeBlocks.tsx` 以 `import { HomeUseTracker as HomeFunnel }` 引入并在 `HomeBlocks` 输出顶部渲染一次。注：「每个语言首页入口都渲染 HomeBlocks」这一前提来自两文件内的仓库注释，`src/app/[locale]/page.tsx` 与 `LocalizedNews` 不在可读清单；由于 tracker 仅在 `/` 上报，该前提对验收 1 的影响仅限默认首页，且该页渲染 HomeBlocks 有注释佐证 |

口径说明（如实记录）：策划原文写「首页主内容区首次点击」，实现为 document 级委托监听：任何位置的首击都计入一次，并通过 `element` 与 `target` 上下文标明实际位置。本变更验收条文措辞为「首页在真实访客操作时…发出一次 use 事件」，未含「主内容区」限定，按验收条文判通过；若站主要求严格限定主内容区，属后续小改动（把委托目标从 document 收窄到主内容容器），不在本复核任务范围内。

### 6.2 验收 2（strat-2026-12-02-185ad844）新页关键词与首屏俄语答案

**结论：通过（静态源码复核）。**

| 检查点 | 判定 | 证据位置 |
| --- | --- | --- |
| 标题含主词 | 通过 | `content/localized-guides/ru/triple-threat.mdx` frontmatter：`title: 'Phantom Blade Zero тройная угроза: что это, как пройти и награда'` |
| meta 描述含主词 | 通过 | 同文件 `description: 'Гайд по phantom blade zero тройная угроза: …'`；`src/app/ru/guides/triple-threat/page.tsx` 的 `generateMetadata` 原样采用 frontmatter title 与 description，canonical 取 `localizedUrl('/guides/triple-threat', 'ru')` |
| H1 以主词为主词 | 通过（含一处推断） | 页面正文由 `<LocalizedGuide locale="ru" slug="triple-threat" />` 渲染该 MDX，与其他俄语攻略同一渲染路径，H1 来自 frontmatter title；`LocalizedGuide` 组件文件不在可读清单，该渲染方式属对既有路径的推断，最终以 build 产物或 runtime 预览为准 |
| 首屏一句俄语答案 | 通过 | MDX 正文首段 `**Короткий ответ:**` 一句话覆盖：是什么（围绕 трёхликая марионетка 的三阶段链）、怎么打（黑烟侧向闪避、收集记忆之花、回谷再战）、奖励（Three-Headed Doll）、是否必做（首战可选，整链为真结局必做且须在不可逆点前完成），且位于全部小节之前 |
| FAQ 覆盖变体词 | 通过 | frontmatter `faq`：问题 1 覆盖 «тройная угроза phantom blade zero»，问题 2 覆盖 «phantom blade zero трехликая марионетка»，问题 3 覆盖奖励，问题 4 覆盖触发位置与记忆之花路线 |

### 6.3 验收 3（strat-2026-12-02-185ad844）互链、入口、lastModified 与 sitemap

**结论：通过（静态源码复核）。**

| 检查点 | 判定 | 证据位置 |
| --- | --- | --- |
| 新页 → 两个既有页 | 通过 | `triple-threat.mdx` 引导段链接 `[гиде по прохождению задания «Тройная угроза»](/ru/guides/guide/triple-threat-quest)` 与 `[гиде по трёхликой марионетке](/ru/guides/bosses/three-faced-puppet)`，正文「Лицо 1」节再次链接后者 |
| `/ru/guides/bosses/three-faced-puppet` → 新页 | 通过 | `content/localized-guides/ru/three-faced-puppet.mdx`：「Краткая версия всей цепочки — … — в [гайде «Тройная угроза»](/ru/guides/triple-threat)」 |
| `/ru/guides/guide/triple-threat-quest` → 新页 | 通过 | `content/localized-guides/ru/triple-threat-quest.mdx`：「…краткая выжимка с наградой и обязательностью цепочки — в [гайде «Тройная угроза»](/ru/guides/triple-threat)」 |
| 俄语首页（/）入口 | 通过 | `src/app/ru/page.tsx` 尾部新增 `<section>`，含 `<Link href="/ru/guides/triple-threat">Гайд «Тройная угроза»: что это, как пройти и награда</Link>`；改动仅在该页内追加，注释明确不触碰共享 hub 组件与其他语言输出 |
| `/ru/guides/bosses` 入口 | 通过 | `src/app/ru/guides/bosses/page.tsx` 同样新增 `<section>` 与 `<Link href="/ru/guides/triple-threat">`，仅俄语页生效 |
| lastModified 取真实日期 | 通过 | `triple-threat.mdx` frontmatter `date: '2026-12-02'`、`lastModified: '2026-12-02'`，与本次增长策划日期一致；页面 metadata `modifiedTime` 与 sitemap 条目均读取该值，无占位日期 |
| 新页进 sitemap | 通过 | `src/app/sitemap.ts`：常量 `TRIPLE_THREAT_PATH = '/ru/guides/triple-threat'`，`tripleThreatLastModified()` 读同一 MDX frontmatter，`tripleThreatPages` 追加进返回数组；注释说明不发 alternates 的原因（该路由仅俄语存在） |

## 7. 依赖与第三方服务核对

**结论：未新增依赖或第三方服务。**

- `package.json`（快照全量可见）：`dependencies`、`devDependencies`、`scripts` 中没有与两项实现相关的新增条目；`quality:gate` 脚本与基线文档 §2 记录一致。
- 变更文件的 import 全部落在仓库既有依赖与模块内：`react`（HomeUseTracker）、`next`（Link、Metadata）、`gray-matter`（既有依赖）、`fs`/`path`（Node 内建，模板既有用法）、`@/components/site/*`、`@/config/*`、`@/shared/lib/seo`（既有模块）。
- `HomeUseTracker.tsx` 渲染 `null`，不注入任何 `<script>`、SDK、CDN 资源或新分析服务，只在访客操作时调用站点已加载的自托管 Plausible（`window.plausible`；缺失即静默跳过）。
- 新页为静态内容加既有组件渲染，无新增外部请求。
- 诚实边界：`pnpm-lock.yaml` 在快照内但无法逐字 diff，依赖结论以 `package.json` 静态核对为准；runtime 的 `pnpm install --frozen-lockfile` 会一并验证 lockfile 一致性。

## 8. 结论汇总

1. 本报告（`docs/shipsite/changes/2026-12-02-growth/quality-report.md`）已生成，记录 quality:gate 五步构成、每步静态复核结果与权威判定口径、失败归属结论。✅
2. 三条变更验收逐条核对完成（第 6 节）：验收 1、2、3 静态复核均为通过，证据位置见表；验收 1 中「构建与质量检查通过」子项以 runtime Required check 留档为最终判定。✅（带 runtime 依赖）
3. 未新增依赖或第三方服务（第 7 节）；相较基线未新增失败项（第 4、5 节，静态层面），最终以 runtime gate 留档为准。✅

## 9. 附记：deploy 构建失败与修复（task_preview_repair 补记）

平台 deploy 构建（`npx opennextjs-cloudflare build`，内部 `next build`）在 "Linting and checking validity of types" 一步失败，报错文件为本变更新增的 `src/app/ru/guides/triple-threat/page.tsx`。定位与修复记录：

- **失败原因**：新页向共享渲染器 `LocalizedGuide` 传入 `slug="triple-threat"`，而 `LocalizedGuideSlug`（`LOCALIZED_GUIDE_PATHS` 的键联合）不含该 slug，TypeScript 判定类型不兼容。第 4 节 typecheck 行的静态复核漏判了这一处，以本节为准更正。
- **修复一（src/components/site/LocalizedGuide.tsx）**：新增内部联合类型 `GuideSlug = LocalizedGuideSlug | 'triple-threat'`，`guide()` / `guidePath()` / `url()` 与组件 props 均接受该 slug；`guidePath` 把 `triple-threat` 映射到 `/guides/triple-threat`。该 slug 仍不进 `LOCALIZED_GUIDE_PATHS`——否则 `localizedGuideStaticParams()` 与全语言 sitemap/hreflang 机器会为只有俄语内容的新页生成不存在的路由与备选链接。canonical、JSON-LD 与 Share 链接因此与渲染器同源；language switcher 对该 slug 隐藏，避免输出五个不存在的语言等价链接。
- **修复二（src/app/ru/guides/triple-threat/page.tsx）**：canonical 改为在页内按渲染器 `url()` 的同一公式构造（origin + locale + path），不再引用 `@/shared/lib/seo` 的 `localizedUrl`（第 4 节已标注该导出无法静态核实），页面 metadata、JSON-LD 与 sitemap 条目三者地址必然一致。
- 第 6 节验收结论不受影响：标题/meta/H1 主词、首屏俄语答案、三页互链、俄语首页与 bosses 入口、lastModified 与 sitemap 条目均维持原实现；俄语新页仍走与其他俄语攻略相同的渲染路径（含 FAQ 手风琴与面包屑 JSON-LD），且第 6.2 节对 H1 渲染路径的推断就此得到源码层面的确认。
- **补记（task_preview_repair_535a4578e690450c8b6a_3）**：deploy 构建仍失败，报错文件即本页 page.tsx——§9「修复二」只改掉了 canonical 的 `localizedUrl` 引用，面包屑 JSON-LD 中残留的 `localizedUrl('/', LOCALE)` 调用从未导入，`tsc`/`next build` 类型检查报「Cannot find name」。本轮将该处替换为与渲染器面包屑一致的 `${gameConfig.origin}/${LOCALE}`；本页不再出现 `localizedUrl`，其余代码与验收结论不变。
- **补记（task_preview_repair_535a4578e690450c8b6a_4）**：Template CI 的 quality:gate 在第 1 步 `pnpm format:check` 失败，prettier 列出 5 个文件（`src/app/[locale]/page.tsx`、`src/app/[locale]/support/page.tsx`、`src/app/ru/guides/bosses/page.tsx`、`src/app/ru/guides/triple-threat/page.tsx`、`src/app/ru/page.tsx`），全部落在本变更触达范围内，按基线文档 §6 属「必须修复」类。本轮只做格式修复、不改任何行为：俄语 JSX 文本按 printWidth=80 重新贪心折行；className 按 prettier-plugin-tailwindcss 顺序重排（站点自定义 `site-*`/`border-site-*`/`bg-site-*`/`text-site-*` 类排最前，其余类按 Tailwind 顺序，排序规则从仓库未被 prettier 标记的干净文件反推）；`next-intl/server`、`next/script` 等外部模块导入移到所在导入块前部；`@/shared/lib/seo` 具名导入按大小写不敏感排序改为 `serializeJsonLd, SHARE_IMAGE`；support 页四处内联 `.map((item) => <li …/>)` 改为 prettier 多行箭头函数体。未删除、跳过或削弱任何既有检查。
- **补记（task_preview_repair_535a4578e690450c8b6a_5）**：quality:gate 第 1 步 `pnpm format:check` 复跑仍失败。本轮继续只做格式修复、不改任何行为：`src/app/[locale]/support/page.tsx` 有 6 处单行 JSX 开标签总宽超过 printWidth=80（1 处 `<p className="site-body-lg …">`、4 处 `<ul className="site-body-md … space-y-2 pl-6 list-disc">`、1 处 `<ol className="… list-decimal">`），改为标签名、className、`>` 各占一行（与仓库未被标记文件的折行方式一致；折行后 className 字符串属性行仍超 80 列属字符串不可再折、prettier 允许）；`src/app/ru/page.tsx`、`src/app/ru/guides/triple-threat/page.tsx`、`src/app/[locale]/page.tsx` 三个被点名文件按现有内容逐字原样重写（含 `HOME_USE_FUNNEL_SCRIPT` 模板字符串逐字保留），规范行尾空白与文件末尾换行。未删除、跳过或削弱任何既有检查，未新增依赖或第三方服务。
