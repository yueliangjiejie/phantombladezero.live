# 多语内容进度

更新：2026-11-02。德语、西班牙语、巴西葡语和俄语各有 **16 个指南／新闻主题**，并各增设 PC 配置、FAQ、客服、联系编辑部、关于本站 5 个实用页。`/de`、`/es`、`/pt`、`/ru` 是该语言的资料入口，带标题／首领／章节检索；新闻单独归档在 `/<语言>/guides/news`，首领索引在 `/<语言>/guides/bosses`。首发 Boss 与战斗文章明确署名第三方来源，不冒充 S-GAME 官方攻略或本站实测。S-GAME 官网有 [德语](https://pbz.s-game.com/de-DE/)、[西班牙语](https://pbz.s-game.com/es-ES/)、[巴西葡语](https://pbz.s-game.com/pt-BR/) 和 [俄语](https://pbz.s-game.com/ru-RU/) 页面，可用于核对专名和日期。

| 文章路径（位于 `/guides/` 下） | 德语 | 西班牙语 | 巴西葡语 | 俄语 |
| --- | --- | --- | --- | --- |
| `guide/complete-guide` | 已发布 | 已发布 | 已发布 | 已发布 |
| `guide/key-art` | 已发布 | 已发布 | 已发布 | 已发布 |
| `guide/getting-started` | 已发布 | 已发布 | 已发布 | 已发布 |
| `guide/controller-and-display-options` | 已发布 | 已发布 | 已发布 | 已发布 |
| `guide/game-overview` | 已发布 | 已发布 | 已发布 | 已发布 |
| `guide/deluxe-edition-upgrade` | 已发布 | 已发布 | 已发布 | 已发布 |
| `combat/first-week-combat-guide` | 已发布 | 已发布 | 已发布 | 已发布 |
| `combat/weapons-and-shadow-armaments` | 已发布 | 已发布 | 已发布 | 已发布 |
| `bosses/gold-masked-one` | 已发布 | 已发布 | 已发布 | 已发布 |
| `bosses/hua-deathly-betrothed` | 已发布 | 已发布 | 已发布 | 已发布 |
| `bosses/three-faced-puppet` | 已发布 | 已发布 | 已发布 | 已发布 |
| `bosses/seven-star-sword-formation` | 已发布 | 已发布 | 已发布 | 已发布 |
| `news/day-one-patch` | 已发布 | 已发布 | 已发布 | 已发布 |
| `news/preload-and-launch` | 已发布 | 已发布 | 已发布 | 已发布 |
| `news/preorder-trailer` | 已发布 | 已发布 | 已发布 | 已发布 |
| `news/release-date-letter` | 已发布 | 已发布 | 已发布 | 已发布 |

进度：每种语言 **16/16 个现有主题 + 5/5 个实用页**，合计 21 篇资料。已译文章相互内链；资料入口、新闻归档和文章分别有自指 canonical、互惠 `hreflang` 与 sitemap URL。针对四语资料的站内检索在入口页客户端执行，不创建可被索引的搜索结果页。四语 PC 配置页依据 S-GAME 原表区分最低／推荐档已列出的系统条件，与没有重列这些条件的光追档。

**整站本地化仍未完成。** `generatedLocales` 仍只有英文和中文；当前四语路由是独立的资料专题，避免把共用模板的英语回退误当作已翻译界面。Legends 投稿／审核、数据库其他栏目与法律页尚无四语版本。四语联系页提供编辑部邮箱入口，没有站内提交表单；它们不处理游戏账号与订单。四语资料专题不出现未经翻译的共用模板内容，也不把 UGC 放进可索引文章。

本地发布验收（2026-11-02）：四语共 88 个 URL 均返回 200，且有对应 `html lang`、自指 canonical、sitemap 与互惠 hreflang；24 个代表性页面分别在 320px、390px 检查，共 48 组，无页面横向溢出或文字截断。四语搜索分别用首领或配置关键词验证命中。37 个不同的 S-GAME 来源 URL 中，36 个直接返回 200；俄语 2023 年公告页因一次 TLS 中断改用官网页面打开核实。

线上发布（2026-11-02）：代码提交 `55c58c3`，Cloudflare Worker 版本 `668ece63-b67b-4a0e-971a-9cd37376cc18`。正式域名抽查四语 28 个页面全部返回 200；sitemap 142 个 URL，所抽查四语页面的 hreflang、更新时间与自指 canonical 正常；Legends 页面及 API 保持 `noindex`。88 个四语 URL 的 IndexNow 请求获得 Yandex 和共享端点 HTTP 200；这不代表已收录。GitHub CI 首次因 `next/font` 解析外部 Google 字体响应失败，原提交重跑后全部通过。

客服与联系页发布（2026-11-02）：`b8c1d21` 在中英文客服页显著位置加入六语切换入口；`5aefdf7` 新增四语联系编辑部页，并把四语客服页中的联系链接改为本语言。两次提交已进入 GitHub `main`，CI 均通过；正式 Worker 版本 `6ce78de3-edd8-4084-a670-bedca17c5326` 保留 `COMMUNITY_DB`。受影响的 10 个页面在真实 Chrome 的 320px、390px 下共检查 20 组，无横向溢出或文字截断；正式域名均返回 200，语言标签、自指 canonical 与 7 组 hreflang 正常，sitemap 共 146 个 URL，含四语联系页。Legends 页面和 API 保持 200。10 个更新 URL 向 Yandex 与 IndexNow 共享端点提交，均获 HTTP 200；这不代表已抓取或收录。

关于本站页发布（2026-11-02）：`b74f46f` 新增四语独立站身份、来源边界与本语言官方入口，并从四语页脚链接。GitHub `main` CI 通过，正式 Worker 版本 `98ffed24-3ae9-43c2-a1c2-fe2cfaa5deaa` 保留 `COMMUNITY_DB`；四个新页及原有客服、联系页、Legends/API 均返回 200。四语关于本站与联系页在真实 Chrome 的 320px、390px 下共检查 16 组，无横向溢出或文字截断。sitemap 共 150 个 URL，四语关于本站页均有自指 canonical 与 7 组 hreflang；四个新 URL 的 IndexNow 通知得到 Yandex 与共享端点 HTTP 200。这不代表搜索引擎已收录。

发布顺序：

1. 继续准备 UGC 操作提示、数据库和法律页的可见文本及隐私说明；其中法律与投稿数据处理文案需逐语审阅，不能直接套英语回退。
2. 共享界面与全部公开页面完成后，才把四个代码加入 `generatedLocales`；检查 320px 与 390px 的首页、栏目、文章、搜索和 Legends。
3. 对每个新增 URL 核对正文语言、`<html lang>`、自指 canonical、可访问的互惠 hreflang、sitemap 和语言切换。发布不等于被搜索引擎收录；上线后分别查看 Bing、Yandex 和 GSC 的处理数据。
