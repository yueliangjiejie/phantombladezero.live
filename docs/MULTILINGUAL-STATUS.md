# 多语内容进度

更新：2026-11-01。按用户选定的分批方案，德语、西班牙语、巴西葡语和俄语开放**官方新闻专题首页、四篇已核对新闻、新手入门页、完整指南阅读地图，两篇注明历史时间边界的官方试玩资料，以及游戏概览和 Steam Deluxe 升级说明**；其余专题和完整站点界面仍未开放。`待做` 表示尚无译稿。S-GAME 官网有 [德语](https://pbz.s-game.com/de-DE/)、[西班牙语](https://pbz.s-game.com/es-ES/)、[巴西葡语](https://pbz.s-game.com/pt-BR/) 和 [俄语](https://pbz.s-game.com/ru-RU/) 页面，可作为专名和日期的校对来源。

| 文章路径（位于 `/guides/` 下） | 德语 | 西班牙语 | 巴西葡语 | 俄语 |
| --- | --- | --- | --- | --- |
| `guide/complete-guide` | 已发布 | 已发布 | 已发布 | 已发布 |
| `guide/key-art` | 待做 | 待做 | 待做 | 待做 |
| `guide/getting-started` | 已发布 | 已发布 | 已发布 | 已发布 |
| `guide/controller-and-display-options` | 待做 | 待做 | 待做 | 待做 |
| `guide/game-overview` | 已发布 | 已发布 | 已发布 | 已发布 |
| `guide/deluxe-edition-upgrade` | 已发布 | 已发布 | 已发布 | 已发布 |
| `combat/first-week-combat-guide` | 待做 | 待做 | 待做 | 待做 |
| `combat/weapons-and-shadow-armaments` | 已发布 | 已发布 | 已发布 | 已发布 |
| `bosses/gold-masked-one` | 待做 | 待做 | 待做 | 待做 |
| `bosses/hua-deathly-betrothed` | 待做 | 待做 | 待做 | 待做 |
| `bosses/three-faced-puppet` | 待做 | 待做 | 待做 | 待做 |
| `bosses/seven-star-sword-formation` | 已发布 | 已发布 | 已发布 | 已发布 |
| `news/day-one-patch` | 已发布 | 已发布 | 已发布 | 已发布 |
| `news/preload-and-launch` | 已发布 | 已发布 | 已发布 | 已发布 |
| `news/preorder-trailer` | 已发布 | 已发布 | 已发布 | 已发布 |
| `news/release-date-letter` | 已发布 | 已发布 | 已发布 | 已发布 |

进度：每种语言 **10/16 篇发布**。专题入口为 `/de`、`/es`、`/pt`、`/ru`，四篇新闻、新手入门、完整指南、两篇历史试玩资料、游戏概览和 Steam Deluxe 升级说明有对应的四语 `hreflang` 与 sitemap URL。英文、中文的其他页面不宣称有四语版本。未译的攻略链接在四语正文中明确标注“英文”，避免误导。

其他 6 篇文章、完整首页、搜索、FAQ、系统需求、Legends 和法律页的目标语言内容尚未完成。现有 `common.json` 只覆盖站点元数据，完整站点组件中仍有英语回退；因此不能把四个代码加入 `generatedLocales`。

发布顺序：

1. 按英语原文和对应官方来源，逐篇编辑剩余 6 篇文章；对于非官方实机攻略，保留来源归属及不确定性，不把译文当作官方证实。
2. 补齐完整首页、导航、搜索、资料页、UGC 操作提示及法律页的可见文本。禁止展示英语回退的混合语言页面。
3. 每种语言的 16 篇文章及共享界面完成后，才启用完整 locale；运行 `pnpm validate:site`、格式、类型、完整构建，检查 320px 与 390px 的首页、栏目、文章、搜索和 Legends。
4. 对每个新增 URL 核对正文语言、`<html lang>`、自指 canonical、可访问的互惠 hreflang、sitemap 和语言切换。发布不等于被搜索引擎收录；上线后分别查看 Bing、Yandex 和 GSC 的处理数据。
