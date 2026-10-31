# Legends 审核与运营

- 中文审核入口：`https://phantombladezero.live/zh/admin/legends`；英文入口：`https://phantombladezero.live/admin/legends`。
- 管理员密钥位于本机此工作树的 `.dev.vars`，键名 `COMMUNITY_ADMIN_TOKEN`。该文件被 Git 忽略，权限为 600。密钥只应在审核页输入，不要放入 URL、截图、日志或仓库。
- “待审核”列表可看留言及截图，选择通过、拒绝、封禁 IP 或昵称。“已公开”列表可隐藏或封禁违规投稿。拒绝、隐藏和封禁会删除其截图内容。
- 昵称、留言、自报成绩和截图属于玩家投稿。审核时检查截图是否与提交成绩相关，不把“附截图”描述为官方核验。收到删除请求后在已公开列表隐藏对应投稿。
- 公开榜单不展示 IP、提交时间或随机内容；玩家投稿仅出现在 `noindex` 的 Legends 页面及 API 中。首页只放静态入口文案。
- 每周查看待审核积压、D1 存储和异常投稿。单图上限 250 KB；D1 免费数据库有容量上限，接近上限时先评估留存策略或 R2，再扩大上传量。
- 如果出现大量分布式刷帖，再接入 Turnstile，并在服务端验证令牌；现有关键词、重复内容、每 IP 24 小时 3 次与封禁规则仍需保留。

## 发布前的版本核对

- 2026-10-31 04:00 UTC 的一次旧源码部署将正式域名上的 Legends 与 `/api/legends` 变成 404，且新 Worker 版本缺少 `COMMUNITY_DB` 绑定。随后已将流量恢复到通过验收的版本 `9e021d1e-2ba2-4522-87a8-54f76b1f2e7b`；原工作区中的未提交 UI 改动仍留在原处，需在后续发布前单独整合。
- 发布前确认源码至少包含提交 `cce9178`，`wrangler.jsonc` 含 `COMMUNITY_DB`，并在构建产物中看到 `/[locale]/legends` 与 `/api/legends`。发布后逐项核对 `/zh/legends`、`/zh/admin/legends`、`/api/legends`、每日榜 API 和 sitemap；只看首页 200 无法发现这类回退。
