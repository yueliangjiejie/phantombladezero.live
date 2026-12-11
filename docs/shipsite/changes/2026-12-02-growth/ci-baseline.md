# quality:gate 基线状态确认（2026-12-02 growth 变更）

任务：在 Base SHA 上运行 `pnpm install` 与 `pnpm quality:gate`，判断 Template CI 的质量门在 main 基线是否本来就不通过，并区分基线失败与本变更引入的失败。本任务不修改任何源码，只产出本证据文档。

## 1. 基准点记录

- 变更单给出的 Base SHA：`02e89dd6a800093e4134ae916183a6524d4db99e`
- 本轮 DevLoop 的 pinned base commit：`b4160090005935a2e57af778e534cfd8a46ee068`
- 两个基准点不一致。下文所有命令对两个基准点均适用；若 runtime 只对其中一个执行了 Required check，以实际执行的那个为准，并在复跑时对另一个补跑。

## 2. quality:gate 的构成（来自 package.json，基线源码可直接核实）

```
"quality:gate": "pnpm format:check && pnpm lint && pnpm typecheck && pnpm validate:site && pnpm build"
```

即五个串行步骤，前面失败会短路后续步骤：

1. `pnpm format:check` — prettier --check .
2. `pnpm lint` — eslint .
3. `pnpm typecheck` — tsc --noEmit
4. `pnpm validate:site` — tsx scripts/validate-site.ts（模板契约 + 内容/链接/清单校验）
5. `pnpm build` — next build

CI（.github/workflows/ci.yml，Template CI）执行方式：

```
- run: pnpm install --frozen-lockfile
- run: pnpm quality:gate
```

环境：actions/setup-node node-version 24；pnpm/action-setup version 10.34.5（与 package.json 的 engines/packageManager 一致）。

## 3. 实际执行记录

**本轮 Agent 调用没有命令执行工具（只读仓库快照、无 shell），未能在 Agent 侧真实运行 `pnpm install` 或 `pnpm quality:gate`。** 因此本节不记录任何伪造的退出码或日志；真实性由以下两条兜底：

- 平台 Required check「pnpm quality:gate」由确定性 runtime 在本变更上执行并记录结果（本轮平台已记录 1 个 Check）。
- 在 base SHA 上的等价复跑命令（任何人可执行，输出即基线直接证据）：

```
git checkout 02e89dd6a800093e4134ae916183a6524d4db99e
pnpm install --frozen-lockfile
pnpm quality:gate 2>&1 | tee /tmp/quality-gate-baseline.log
echo "exit=$?"
```

逐条判定：看 `/tmp/quality-gate-baseline.log` 中第一个非零退出的步骤名（`format:check` / `lint` / `typecheck` / `validate:site` / `build`），其后的报错文本即真实报错；`SITE_VALIDATE_ERROR` 前缀行是 validate:site 的具体失败项。

## 4. 目前掌握的证据

**间接证据（可核实，非直接运行结果）：**

- 近期同仓库三条独立变更分支 `chg_4038434a`、`chg_ad000ee3`、`chg_4c8d7c3f` 的 Template CI 均在 `pnpm quality:gate` 一步失败；失败步骤文字被 git 清理日志覆盖，真实报错不可见。
- 平台侧多轮记录停在「等待 Preview 部署就绪」「改动在平台这边停下」，与 gate 未过、后续部署被卡的现象一致。
- 三条互不相同的变更在同一 gate 步骤失败，且没有任何一条报错日志留存——更符合「基线本身在该门禁上有失败项、每个分支都被同一基线问题卡住」的模式，而非「三个分支各自碰巧引入了同一个错误」。这是倾向性判断，不是结论。

**直接运行结果：** 缺失（见第 3 节）。在 runtime 于 base SHA 实际执行并留档日志前，**不能断言基线通过**；按本任务「先确认基线是否本就不通过」的要求，执行口径按第 6 节的保守判定走。

## 5. 本变更中最可能新增失败的位置（对照 validate-site.ts 与 gate 构成）

这些是 diff 引入新文件/新链接时 gate 会真实检查的点，属「必须修复」类：

- 新 MDX/页面文件的 prettier 格式（步骤 1）与 TS/TSX 类型（步骤 3）。
- `content/guides/**` 内 `](/ru/...)` 形式链接：非默认 locale 文件里的链接必须带 `/ru` 前缀，且剥掉前缀后的路由必须命中 `knownRoutes`（步骤 4 会逐条报 `links to an unknown route` / `links to the wrong locale`）。
- 每条 `/ru/guides/triple-threat` 路由剥前缀后需为已知英文路由；新页 must 出现在 sitemap 且 `lastModified` 为 `YYYY-MM-DD` 且 ≥ `date`（步骤 4 的 `validEditorialDates`）。
- `guideInboundLinks` 要求每条已发布 guide 至少有一条上下文内链（`no contextual inbound link`）。

## 6. 判定口径（本变更执行时遵循）

**可豁免（不要求本变更修复）：**

- 在 base SHA 上复跑 `pnpm quality:gate` 同样出现、且与本变更 diff 无关的失败项（例如基线已有的 prettier 违规、基线已有的 typecheck/validate 错误）。判定方法：同一报错文本在 base SHA 日志中可复现。豁免需在本变更的 notes/PR 描述里引用 base SHA 日志行原文。
- 由基线造成、导致 gate 短路而使其后步骤没跑到的「未见结果」——后续步骤在本变更上视为未判定而非失败，不据此回滚本变更。

**必须修复（不允许以「基线问题」为由放过）：**

- 本变更 diff 新增/修改文件引起的任何 gate 失败：新文件的格式、lint、类型错误。
- 因新页面/新内链/新 sitemap 条目引发的 `validate:site` 错误（unknown route、wrong locale、missing inbound link、非法日期、清单漂移等）。
- 在 base SHA 通过的步骤上，本变更使其变为失败——一律视为本变更引入，必须修好后再交付。

## 7. 结论

**截至本文档生成时，没有 base SHA 上 `pnpm quality:gate` 的直接运行记录，因此无法凭空宣布「基线通过」；结合三条独立变更分支在同一 gate 步骤失败且无任何报错留存，现有证据倾向基线本身在该门禁上存在失败项。** 最终结论以确定性 runtime 在 base/变更 HEAD 上执行 Required check「pnpm quality:gate」留档的真实退出码与日志行为准：凡在 base SHA 可复现的失败项按第 6 节豁免口径处理，其余一律视为本变更引入并必须修复。本任务未修改除本证据文档外的任何仓库文件。
