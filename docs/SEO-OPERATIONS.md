# 内容更新与搜索维护

更新：2026-11-02。本文件区分自动刷新、人工成文和搜索引擎处理时间，不把“接口拉到新闻”当成“本站已核实并发布文章”。

## 2026-11-02 周检记录

- 正式域名首页、中英文首页、`robots.txt`、`sitemap.xml` 均返回 200；robots 声明正式 sitemap。sitemap 有 150 个 URL，其中 40 个中英文攻略／新闻 URL 均返回 200，且自指 canonical 正确。仓库站点校验为 1163 项、0 错误，包含已发布四语内容的内链与孤儿页检查。
- GSC「核心网页指标」上次更新为 **2026-10-31**：移动端、桌面端都显示过去 90 天使用数据不足，因此没有可记录的真实 LCP、INP、CLS 数值。不可用实验室跑分代替。
- GSC 近 28 天「网页」表在 **2026-11-02** 查看：相对曝光较高但尚无点击的页面是 `/zh/guides/bosses`（76 次曝光）、`/guides/bosses/three-faced-puppet`（62 次）和 `/guides/bosses/seven-star-sword-formation`（33 次）。样本仍小，暂不据此改标题或判定 SEO 修复成败；后续结合查询词、排名与索引状态复核。
- [S-GAME 官网](https://pbz.s-game.com/en-US/)新闻导航与 [Steam 官方社区公告](https://store.steampowered.com/news/app/4115450)核对后，最新可确认的 Steam 官方公告仍为 **2026-10-28** 的[「Reason and Madness」](https://store.steampowered.com/news/app/4115450/view/698779962638860721)，本站已有独立文章；没有新的可核实官方公告需要发布。Steam 普通新闻接口混有第三方媒体稿，不能把它们当作官方公告。

## 更新节奏

- 首页快讯在页面打开时、回到前台时以及每 5 分钟请求一次 `/api/news`。接口对 S-GAME 官网、官方 Steam 和区域新闻源使用 5 分钟缓存。第三方标题仅链接原文，不自动写入本站正文。
- 已启用「影之刃零官方资讯快检」：每天四次检查 S-GAME 与官方 Steam 是否有新的、有玩家价值的公告。重要更新的目标是**发现后 24 小时内**形成有来源、日期和内链的独立中英文章；先核实再发布，抓取失败或来源冲突时标明阻塞。每周另有站点、链接和 GSC 巡检。
- 攻略、版本和配置页在新官方资料或可复核实机证据出现时更新；历史公告保留原发布时间，并在后续来源改变结论时标注修订。每月清点孤儿页、旧链接与过期建议。

## 发布与复盘门槛

- 生产图标沿用同一套深色金字品牌图形：256px favicon、192/512px 图标、180px Apple 图标和 32px ICO。发布前检查正方形、清晰度、`rel=icon` 与正式域名 200；上线后保持 URL 稳定。
- Legends、留言墙、审核页及其 API 不进入 sitemap；UGC 页面带 `noindex`，API 带 `X-Robots-Tag: noindex`。首页仅有静态入口，不把玩家随机内容写进文章正文、标题或结构化数据。
- 生产广告组件当前不渲染。排名波动先核对标题、描述、H1、关键词表达、UGC、移动端、广告、速度和索引状态，再分析竞争页面。SEO 修复以发布后的抓取、索引和数周级趋势复盘，不用 24 小时的排名变化判定成败。
- 新语言按已核对的页面范围开放路由、sitemap 与双向 hreflang。当前英语、简体中文为完整站点；德语、西班牙语、巴西葡语、俄语各有 16 个现有指南／新闻主题，并提供本语言的 PC 配置、FAQ、客服、编辑部联系与关于本站页。Legends、其他数据库栏目和法律页仍待逐语完成；详见 `docs/MULTILINGUAL-STATUS.md`。
- 每次 UI 发布前检查受影响页面的 320px 和 390px 视口，确认没有横向溢出、裁切或不可读文字。

## Bing 与 Yandex

正式域名的 `/robots.txt` 已声明 `/sitemap.xml`，两家搜索引擎均可按该入口发现站点地图。2026-11-01（北京时间）在已登录账户中核实：

| 平台 | 本站属性 | 站点地图账户级状态 | 后续核对 |
| --- | --- | --- | --- |
| Bing Webmaster Tools | `phantombladezero.live/` 已在站点选择器中 | `https://phantombladezero.live/sitemap.xml` 提交成功；列表显示 1 份，状态 **Processing**，发现 URL 为 0，尚无最后抓取时间。界面显示提交日期 2026-10-31（平台时区）。 | 等待平台处理后看最后抓取、错误和发现 URL；不能把“提交成功”写成“已收录”。 |
| Yandex Webmaster | `https://phantombladezero.live` 已在账户属性选择器和站点概况中 | Sitemap files 工具明确显示 **read-only mode**，Add 按钮被禁用，当前无法账户级提交或请求重抓；概况也提示数据暂不更新。页面未显示可核实的提交/处理记录。 | 平台恢复后提交相同 sitemap，记录提交日期、处理结果和索引变化。 |

新增或实质更新的文章可再用 IndexNow 通知参与的搜索引擎；通知不等于收录。SEO 修复应先核对自身页面与抓取状态，再按搜索引擎处理周期观察，不以 24 小时波动下结论。

## 本次发布与核对

- 2026-11-01：四语各新增游戏概览与 Steam Deluxe 升级说明，共 8 篇；每种语言现有 10/16 篇文章。内容采用对应语言的 S-GAME 官方版本名、Steam 实际升级包说明，并避免推断其他平台的购买规则。格式、Lint（0 错误）、类型、站点校验（835 项、0 错误）和完整 OpenNext 构建通过；新文章及改动的四语完整指南在真实 Chrome 320px、390px 下共 24 次检查，无横向溢出或文字裁切，目视检查了巴葡概览页和德语升级页。
- GitHub `main` 提交 `3cd2b8f` 的 CI 已通过，已部署为 Worker `1d4fe4d4-5cb1-4ca7-b53f-d8efbe2f2927`，`COMMUNITY_DB` 绑定仍在。正式域名 8 篇新文章及其中英文原页均返回 200，语言标签、自指 canonical、7 组互惠 `hreflang` 与 sitemap 对应；sitemap 共 88 个 URL。Legends/API 仍可访问，Legends 仍 `noindex` 且不在 sitemap。8 个新 URL 提交至 IndexNow 参与方与 Yandex 端点，均获 HTTP 200；收录与账户级处理状态仍须另行核对。
- 2026-11-01：四语各新增武器与七星剑阵历史试玩资料，共 8 篇；每种语言现有 8/16 篇文章。资料分别引用对应语言的 S-GAME 官方页面，并注明 2024/2025 的展示不能直接当成当前版本攻略。英文版本概览中预购饰品名称按官网由 `Treasure Gourd` 改为 `Treasure Basin`。
- GitHub `main` 提交 `6eeb9c4` 的 CI 成功，已部署 Worker `79290d24-3436-48f8-863d-d39abd3d3643`，部署日志确认 `COMMUNITY_DB`。格式、Lint（0 错误）、类型、站点校验（771 项、0 错误）与完整 OpenNext 构建通过。新文章及改动的四语完整指南在真实 Chrome 的 320px、390px 下共检查 24 次，没有横向溢出或文字裁切，并目视检查俄语 Boss 页截图。
- 正式域名 8 篇新文章均返回 200，`<html lang>`、自指 canonical、7 组互惠 `hreflang` 与 sitemap 对应；sitemap 现有 80 个 URL。Legends 页面保持 `noindex` 且不在 sitemap，Legends API 返回 200。向 `api.indexnow.org/indexnow` 与 `yandex.com/indexnow` 分别提交 8 个已上线 URL，两端返回 HTTP 200；这仅证明接收通知。账户级 Bing/Yandex 处理状态沿用上表最后一次可见核对，当前浏览器会话读取超时，不能声称状态已更新。
- 2026-11-01：德语、西语、巴西葡语、俄语各新增一篇《完整指南》阅读地图；每种语言现有 6/16 篇已发布文章。未译攻略的链接均指向实际存在的英文页并标注语言。格式、类型、Lint、站点校验及完整 OpenNext 构建通过；新文章与四语入口在真实 Chrome 的 320px、390px 下共 16 次检查，均无横向溢出或文本裁切，并目视检查了德语文章及入口截图。
- GitHub `main` 提交 `d2e5106` 已部署为 Worker 版本 `929f1236-5397-4e6d-8291-28f1f720d06d`，`COMMUNITY_DB` 绑定仍在。正式域名四篇新文章均为 200，语言标签、自指 canonical、7 组互惠 `hreflang`、四语入口内链与 sitemap 对应；sitemap 共 72 个 URL。Legends/API、favicon 和搜索引擎验证文件正常。四个新 URL 向 Yandex 与 IndexNow 参与方端点提交后均获 HTTP 200 接收响应，收录状态仍待平台处理。
- 2026-11-01：四语新手入门页各一篇上线，连同既有四语新闻专题共 24 个四语 URL。合并 GitHub 新增的支持页与验证文件后，完整 OpenNext 构建、格式、类型和站点校验通过（815 项、0 错误）。新手入门页及中英支持页在真实 Chrome 320px、390px 下共 12 次检查，横向溢出与文本裁切均为 0，并目视检查了俄语指南和中文支持页截图。
- GitHub `main` 提交 `e52e822` 已部署为 Cloudflare Worker 版本 `09612ec7-1514-40b5-bbdb-b46a5669ee25`；部署绑定仍含 `COMMUNITY_DB`。正式域名的 24 个四语 URL 均返回 200，`<html lang>`、自指 canonical、7 组互惠 `hreflang` 与 sitemap 对应；sitemap 共 68 个 URL。Legends API 和页面、favicon、Yandex 验证文件、IndexNow 密钥文件均正常，未开放的德语完整指南返回 404。
- 使用站点现有密钥向 `yandex.com/indexnow` 和 `api.indexnow.org/indexnow` 分别通知上述 24 个 URL，两端均返回 HTTP 200。账户界面复核仍显示 Bing sitemap 为 **Processing**、发现 URL 为 0，Yandex Sitemap files 为 **read-only mode** 且 Add 禁用。IndexNow 的 200 仅表示接收通知，抓取和收录状态仍需后续核对。
- 2026-11-01：四语新闻专题入口及各一篇代表文章，连同中英新闻页，在 320px、390px 下共 20 次移动视口测量；20 次有效，溢出、掩盖裁切及文字宽度耗尽均为 0。四语专题仅包含经核对的官方新闻，不开放混合语言攻略页。
- 已上线的 sitemap 新增 4 个四语入口及 16 篇译文，合计 64 个 URL。正式域名逐一检查 20 个新 URL 均为 200，`<html lang>`、自指 canonical 和 7 个互惠 `hreflang` 均正确；完整站点其他页面仍只有中英版本。
- GitHub `main` 提交 `c4fcf41` 的 CI 成功；Cloudflare Worker 版本 `fba13be7-2faa-4fb5-9824-672fcf7845e2` 已部署至正式域名。线上中英首页及新闻、Legends 页面与 API、robots.txt、favicon 均返回 200；未开放的德语完整指南返回 404。Legends 页面和 API 保持 `noindex`，`COMMUNITY_DB` 绑定在部署结果中可见。
- 发布后再次查看账户：Bing 仍为 **Processing**，尚无抓取日期和发现 URL；Yandex Sitemap files 仍处于只读模式，不能账户级提交。搜索引擎处理结果仍待后续复核。

- 2026-10-31：中英文首页及 Legends，320px、390px，共 8 次真实移动视口测量；8 次有效，溢出、掩盖裁切及文字宽度耗尽均为 0。截图另行目视检查。
- 构建产物的 sitemap 含 21 个英文与 21 个中文 URL；每条都有 `en`、`zh`、`x-default`，所有目标均在 sitemap 中。Legends 和审核页不在其中。
- favicon PNG、ICO、192/512px 与 Apple 图标在本地构建均返回 200；搜索结果何时更新仍取决于搜索引擎重新抓取。
