# quality:gate 基线取证 — Base SHA 02e89dd6

- 仓库：`tiankonglan/tomtwiki`
- Base SHA：`02e89dd6a800093e4134ae916183a6524d4db99e`
- 变更窗口：2026-12-02 增长策划（`strat-2026-12-02-fbf21bec` 首页 use 事件 / `strat-2026-12-02-185ad844` 俄语 тройная угроза 新页）
- 本文件范围：仅取证与判定口径，**不含任何源码修改**

> **取证声明（必读）**
> 本文件由规划 Agent 在**没有 shell 的仓库快照**中撰写。
> - §2、§5、§6 的内容全部来自对 `package.json`、`.github/workflows/ci.yml`、`scripts/validate-site.ts`、`template-contract.json` 的**静态阅读**，可复核。
> - §4「逐步结果」中的命令输出**尚未被本 Agent 采集**，只能由运行时 / CI 在该 Base SHA 上实际执行后回填。
> - 因此本文件**不主张**任何命令已被执行、任何步骤已通过或已失败；最终判定以运行时 `pnpm quality:gate` 在 `02e89dd6` 上的真实输出为准（见 §7）。

---

## 1. 取证对象与已知阻断证据

近期三个变更分支在 Template CI 的 `pnpm quality:gate` 一步失败：

- `chg_4038434a`
- `chg_ad000ee3`
- `chg_4c8d7c3f`

失败步骤的真实报错文本被 git 清理日志覆盖，**无法从现有证据判断是基线失败还是变更引入**。本任务即为消除这一归因盲区。

需要回答的问题：

1. `pnpm quality:gate` 在 `02e89dd6`（main 基线）是否本来就通过？
2. 若基线已红，哪些失败项可豁免、哪些必须在本变更里修好？

---

## 2. 门禁定义（静态事实，来源 `package.json` / `.github/workflows/ci.yml`）

### 2.1 复合门禁

`package.json` → `scripts.quality:gate`：

```text
pnpm format:check && pnpm lint && pnpm typecheck && pnpm validate:site && pnpm build
```

`&&` 串联，**短路**：前一步非零退出，后续步骤不会执行。历史上失败步骤的文字被清洗日志吃掉，正是因为真实报错在前段步骤而 CI 只打印了整条命令。

### 2.2 各子步骤定义

| 顺序 | 命令 | 定义（`package.json`） | 依赖 |
| --- | --- | --- | --- |
| 1 | `pnpm format:check` | `prettier --check .` | `prettier`, `prettier-plugin-tailwindcss`, `@ianvs/prettier-plugin-sort-imports` |
| 2 | `pnpm lint` | `eslint .` | `eslint`, `eslint-config-next` |
| 3 | `pnpm typecheck` | `tsc --noEmit` | `typescript`, `tsconfig.json` |
| 4 | `pnpm validate:site` | `tsx scripts/validate-site.ts` | 需要 `.source`（由 `postinstall: fumadocs-mdx` 生成） |
| 5 | `pnpm build` | `next build` | 需要完整内容树、`next.config.mjs`、`fumadocs-mdx` |

### 2.3 CI 环境（`.github/workflows/ci.yml`）

```text
quality job (ubuntu-latest)
  actions/checkout@v4
  pnpm/action-setup@v4      version: 10.34.5
  actions/setup-node@v4     node-version: 24, cache: pnpm
  pnpm install --frozen-lockfile
  pnpm quality:gate         <-- 历史失败落点（步骤名：Template CI / quality）
```

关键点：

- 引擎约束 `node >=24`、`pnpm >=10`，`packageManager: pnpm@10.34.5`。
- `postinstall: fumadocs-mdx` 会在 `pnpm install` 阶段生成 `.source/`。**跳过 install 直接跑 `validate:site` / `build` 会失败**，这类失败属环境问题，不属基线缺陷。
- 因此复现必须严格按 `pnpm install` → `pnpm quality:gate` 的顺序，使用 Node 24 + pnpm 10.34.5。

---

## 3. 取证执行计划（供运行时/CI 或人工回填使用）

在 `02e89dd6a800093e4134ae916183a6524d4db99e` 的全新检出上、干净工作区执行：

```bash
git checkout 02e89dd6a800093e4134ae916183a6524d4db99e
node -v          # 期望 v24.x
pnpm -v          # 期望 10.34.5
pnpm install --frozen-lockfile
```

先按子步骤逐个执行以**定位**（`quality:gate` 的短路会掩盖后段失败）：

```bash
pnpm format:check ; echo "EXIT_format=$?"
pnpm lint         ; echo "EXIT_lint=$?"
pnpm typecheck    ; echo "EXIT_typecheck=$?"
pnpm validate:site; echo "EXIT_validate=$?"
pnpm build        ; echo "EXIT_build=$?"
```

最后执行原始门禁，作为与 CI 完全一致的复现：

```bash
pnpm quality:gate 2>&1 | tee /tmp/quality-gate-base.log ; echo "EXIT_gate=$?"
```

取证要求（每步都要留全）：

1. 完整命令原文
2. 退出码（`$?`）
3. 失败时的**真实报错文本**：
   - Prettier：`[warn] <file>` 列表 + 结尾 `Code style issues found in N files`
   - ESLint：`<file>:<line>:<col>  error  <rule>  <message>` 及结尾 `✖ N problems (X errors, Y warnings)`
   - tsc：`<file>(<line>,<col>): error TSxxxx: <message>`
   - validate:site：以 `SITE_VALIDATE_ERROR ` 逐行的错误行，以及结尾 `SITE_VALIDATE_DONE status=failed checks=N errors=M`
   - build：`Failed to compile` / `Error:` 首段（通常 20–40 行足以归因）
4. 日志保留：CI 端请下载失败 job 的 raw log 存档，不要只贴被折叠的步骤标题；本文件对应的原始日志建议命名 `quality-gate-base.log`。

---

## 4. 逐步结果（Base SHA 02e89dd6）

> **状态：未采集（NOT CAPTURED）。** 本 Agent 无 shell 权限，没有执行 §3 中任何命令。下表为回填模板，由运行时 `pnpm quality:gate` 的结果或人工在 Base SHA 上复现后填写。**任何格子不得预填「通过」臆测。**

| 步骤 | 命令 | 退出码 | 关键日志（真实报错首行/摘要） | 结论 |
| --- | --- | --- | --- | --- |
| 0 | `pnpm install --frozen-lockfile` | 未采集 | 未采集 | — |
| 1 | `pnpm format:check` | 未采集 | 未采集 | — |
| 2 | `pnpm lint` | 未采集 | 未采集 | — |
| 3 | `pnpm typecheck` | 未采集 | 未采集 | — |
| 4 | `pnpm validate:site` | 未采集 | 未采集 | — |
| 5 | `pnpm build` | 未采集 | 未采集 | — |
| 6 | `pnpm quality:gate`（整条，CI 同构） | 未采集 | 未采集 | — |

### 4.1 归因矩阵（回填时使用）

| 场景 | 基线（02e89dd6） | 本变更分支 | 归因 | 处理 |
| --- | --- | --- | --- | --- |
| A | 红 | 红，报错行集合相同 | 基线失败 | 按 §5 豁免，变更说明中记录 |
| B | 红 | 红，出现新的报错行 | 混合 | 只修新增项，§5 豁免仅覆盖旧项 |
| C | 绿 | 红 | 本变更引入 | 必须修好，不可豁免 |
| D | 红 | 绿 | 本变更顺带修复 | 记录即可 |

---

## 5. 判定口径：可豁免 / 必须修复

前提：豁免只在**场景 A**（同一条报错在 Base SHA 与该分支上逐字可比对地重现）成立。仅凭「看起来像模板问题」不构成豁免。

### 5.1 可豁免（基线失败，允许带病提交，但必须在变更说明中列出）

1. **`format:check`** 对本变更**未触碰**的文件报出的 `[warn]` 项（例如 `src/generated/*`、历史 MDX 或锁文件相关格式化差异）。
2. **`lint`** 在**未触碰**文件中既有规则命中的 error/warning（如 Next 模板遗留的 `react-hooks/*`、`@next/next/*`）。
3. **`typecheck`** 在**未触碰**文件中既有的 `TSxxxx` 报错。
4. **`validate:site`** 既有 `SITE_VALIDATE_ERROR` 行，且行文本在基线与分支完全一致（`checks`/`errors` 计数因新增内容增长属正常，不计为新增失败）。
5. **`build`** 因模板占位内容、缺失远端资源、`sharp`/`workerd` 等平台差异导致的既有失败，且失败堆栈与本变更涉及的路由/组件无关。
6. **环境性失败**：Node/pnpm 版本不符、缺少 `pnpm install` 导致 `.source/` 未生成——属复现方法错误，既不算基线失败也不算变更失败，必须用正确环境重跑。

### 5.2 必须修复（不可豁免）

1. 任何**仅在加入本变更后才出现**的报错行（`format:check` 新增文件、新增 `SITE_VALIDATE_ERROR`、新增 `TSxxxx`、新增 ESLint error）。
2. 本变更新增/修改文件的格式化问题（新 `.mdx`、新组件、新文档）。
3. 本变更新增路由 / 新增 import 引起的 `typecheck` 失败。
4. `validate:site` 中与本变更直接相关的既有校验：路由注册、内链、i18n 回退、sitemap/路由一致性（详见 §6）。
5. `build` 在新增路由上失败（页面编译错误、缺失导出、非法 JSX/MDX）。
6. 因新增依赖或第三方服务导致的任何失败——本变更**明确不允许**新增依赖或第三方服务，出现即为缺陷。

### 5.3 汇报格式

在本变更的说明/PR 描述中固定使用：

```text
quality:gate @ base 02e89dd6 -> 通过/失败 (退出码 N)
失败步骤：<format:check|lint|typecheck|validate:site|build>
报错摘要：<首行原文>
归因：基线 / 本变更引入 / 混合
豁免项：<逐条列出，含原文>
已修复项：<逐条列出>
```

---

## 6. 静态风险点：本变更最容易踩到的既有校验

以下均为 `scripts/validate-site.ts` 中**已存在**的断言，本变更的两条决定项会直接命中，执行时必须先自查（**属 §5.2 必须修复类**，不能拿「基线问题」豁免）：

1. **locale 全量回退检查**
   ```text
   fs.existsSync(`content/guides/${guide.slug}.${locale}.mdx`)
   ```
   对每个非默认 locale，默认语言的每篇 guide 都必须有对应文件，否则报
   `${locale} guide falls back to English: ${guide.href}`。
   → 新增 `/ru/guides/triple-threat` 时，必须确认所有 active locale 的回退要求，不能只补俄语。

2. **站内链接必须命中 knownRoutes**
   ```text
   ${relative} links to an unknown route: ${href}
   ```
   新页正文与入口页里的每个 `](...)` 站内链接都必须已被 `knownRoutes`（或 `isPublishedInternationalRoute`）覆盖；新路由需要同步进入路由/sitemap 体系。

3. **locale 前缀检查**
   ```text
   ${relative} links to the wrong locale: ${href}
   ```
   俄语内容里的站内链接必须带 `/ru` 前缀（默认语言内容反向禁止出现非默认 locale 前缀）；同时要求 `/ru/guides/bosses` 在 `isPublishedInternationalRoute` 白名单内。

4. **每篇 guide 至少一条上下文内链**
   ```text
   ${locale} guide has no contextual inbound link: ${route}
   ```
   新增页面必须被至少一个同 locale 的其他页面正文链接，且它自身也要外链出去（决定项要求与 `/ru/guides/bosses/three-faced-puppet`、`/ru/guides/guide/triple-threat-quest` 三页互链）。

5. **首页 block 目标路由**
   ```text
   homepage block ${block.id} targets unknown route: ${href}
   ```
   若为入口在首页 block 里加链接，目标必须在 `knownRoutes` 中出现。

6. **格式与文案预算**
   `pnpm format:check` 覆盖 `prettier --check .`，新增的 `.mdx`/`.ts`/`.md` 必须是 Prettier 干净输出；新增俄语文案不要引入非法 frontmatter（`date` / `lastModified` 需 `YYYY-MM-DD` 且 `lastModified >= date`，见 `validEditorialDates`）。

7. **契约哈希**
   `siteManifest.templateContractSha256 === jsonSha256(contract)`：本变更**不得**修改 `template-contract.json`，否则触发 `site manifest template contract hash drift`。

---

## 7. 结论

### 7.1 对「quality:gate 在基线是否通过」的判定

- **静态可见范围内，未发现可判定的基线失败证据，也未发现可判定的基线通过证据。** 本 Agent 未执行任何命令，历史三个分支的失败文本已被日志清理覆盖，因此**不能**宣称基线通过或基线失败。
- 唯一可信结论来源：运行时必检项 **`pnpm quality:gate` 在 `02e89dd6a800093e4134ae916183a6524d4db99e` 上的实际输出**。运行时执行后，请把真实结果回填进 §4 表格，并把 §7.2 的结论改为二选一。
- 需要特别区分的两种红：
  - **基线红**：在不含本变更的 `02e89dd6` 上，同一报错逐字重现 → 按 §5.1 豁免并在变更说明中记录。
  - **变更红**：只在本变更分支出现 → 按 §5.2 必须修复，不可豁免。

### 7.2 待回填的判定句（保持二选一，不得同时勾选）

```text
[ ] quality:gate 在基线 02e89dd6 通过（退出码 0）
    → 本变更口径：任何红色都是本变更引入，全部必须修复，无豁免项。

[ ] quality:gate 在基线 02e89dd6 失败（退出码 N，失败步骤：____）
    → 本变更口径：仅豁免 §4 表格中与基线逐字一致的报错行（清单见 ____）；
      其余新增报错、以及 §6 列出的与本变更相关的既有校验，全部必须修复。
```

### 7.3 本变更执行时遵循的判定口径（无论基线红绿都成立）

1. 先跑基线、再跑分支，两者用同一 Node 24 / pnpm 10.34.5 / 同一 `--frozen-lockfile`，**报错必须逐字比对**。
2. 只豁免「基线就有、逐字相同、且不在本变更触碰文件内」的报错。
3. §6 的七类校验是本变更的直接责任，即使它们在基线也存在失败，只要本变更触碰了相关路径，就必须修好。
4. 不新增依赖、不新增第三方服务；出现即为缺陷，不适用豁免。
5. `quality:gate` 保留短路语义，归因必须来自逐子步骤执行，而不是整条门禁的第一个失败点。

---

## 8. 附录：日志采集与保留

```bash
# 逐步骤定位 + 保留原始输出
set -o pipefail
for step in format:check lint typecheck validate:site build; do
  echo "===== pnpm ${step} ====="
  pnpm "${step}" 2>&1 | tee -a /tmp/quality-gate-base.log
  echo "EXIT_${step}=$?" | tee -a /tmp/quality-gate-base.log
done
# 整条门禁（与 CI 同构）
pnpm quality:gate 2>&1 | tee -a /tmp/quality-gate-base.log
```

- CI 端请不要只依赖折叠后的步骤标题；失败时下载 raw log 或把 `tee` 结果作为 artifact 上传，避免再次出现「报错被 git 清理日志覆盖」。
- 本文件在回填 §4 与 §7.2 之前，只能作为**取证方案 + 判定口径**使用。
