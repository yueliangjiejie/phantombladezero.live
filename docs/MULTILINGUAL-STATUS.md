# 多语内容进度

更新：2026-11-01。`草稿` 表示文件存于 `content/translation-drafts/`，**尚未上线**；`待做` 表示尚无译稿。四种语言全部保持非激活状态，避免用户看到英文回退。S-GAME 官网有 [德语](https://pbz.s-game.com/de-DE/)、[西班牙语](https://pbz.s-game.com/es-ES/)、[巴西葡语](https://pbz.s-game.com/pt-BR/) 和 [俄语](https://pbz.s-game.com/ru-RU/) 页面，可作为专名和日期的校对来源；本站译稿仍须逐篇核对。

| 文章路径（位于 `/guides/` 下） | 德语 | 西班牙语 | 巴西葡语 | 俄语 |
| --- | --- | --- | --- | --- |
| `guide/complete-guide` | 草稿 | 草稿 | 草稿 | 草稿 |
| `guide/key-art` | 待做 | 待做 | 待做 | 待做 |
| `guide/getting-started` | 待做 | 待做 | 待做 | 待做 |
| `guide/controller-and-display-options` | 待做 | 待做 | 待做 | 待做 |
| `guide/game-overview` | 待做 | 待做 | 待做 | 待做 |
| `guide/deluxe-edition-upgrade` | 待做 | 待做 | 待做 | 待做 |
| `combat/first-week-combat-guide` | 待做 | 待做 | 待做 | 待做 |
| `combat/weapons-and-shadow-armaments` | 待做 | 待做 | 待做 | 待做 |
| `bosses/gold-masked-one` | 待做 | 待做 | 待做 | 待做 |
| `bosses/hua-deathly-betrothed` | 待做 | 待做 | 待做 | 待做 |
| `bosses/three-faced-puppet` | 待做 | 待做 | 待做 | 待做 |
| `bosses/seven-star-sword-formation` | 待做 | 待做 | 待做 | 待做 |
| `news/day-one-patch` | 草稿 | 草稿 | 草稿 | 草稿 |
| `news/preload-and-launch` | 草稿 | 草稿 | 草稿 | 草稿 |
| `news/preorder-trailer` | 草稿 | 草稿 | 草稿 | 草稿 |
| `news/release-date-letter` | 草稿 | 草稿 | 草稿 | 草稿 |

进度：每种语言 **5/16 篇草稿，0/16 篇发布**。另外 11 篇文章、首页、导航、搜索、FAQ、系统需求、Legends 和法律页的目标语言内容尚未完成。当前 `common.json` 只覆盖站点元数据，页面组件中仍有英语回退；因此不能只把四个代码加入 `generatedLocales`。

发布顺序：

1. 按英语原文和对应的 S-GAME 官方语言页，逐篇编辑 11 篇缺失文章；对于非官方实机攻略，保留来源归属及不确定性，不把译文当作官方证实。
2. 校对现有 5 篇草稿的专名、数字、日期、Steam 原文链接与站内链接；补齐首页、导航、搜索、资料页、UGC 操作提示及法律页的可见文本。禁止展示英语回退的混合语言页面。
3. 每种语言的 16 篇文章及共享界面完成后，移动至 `content/guides/`，启用对应 locale；运行 `pnpm validate:site`、格式、类型、完整构建，检查 320px 与 390px 的首页、栏目、文章、搜索和 Legends。
4. 对每个新 URL 核对正文语言、`<html lang>`、自指 canonical、可访问的互惠 hreflang、sitemap 和语言切换，再发布。发布不等于被搜索引擎收录；上线后分别查看 Bing、Yandex 和 GSC 的处理数据。
