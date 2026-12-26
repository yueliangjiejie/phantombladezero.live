import { FaqStatic } from '@/components/site/FaqStatic';
import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { SupportEvents } from '@/components/site/PlayerTools';
import { SectionTitle } from '@/components/site/ui';
import { setRequestLocale } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { gameConfig } from '@/config/game';
import { locales } from '@/config/locale';
import { NEWS_COPY, NEWS_LOCALES } from '@/config/news-locales';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const zh = locale === 'zh';
  return buildPageMetadata({
    titleAbsolute: zh
      ? 'Phantom Blade Zero support · 影之刃零官方客服与故障排查'
      : 'Phantom Blade Zero support: contact S-GAME and fix crashes, saves, refunds',
    description: zh
      ? '《影之刃零》客服支持：账号、订单、崩溃、存档与退款问题排查，直达 S-GAME 官方客服表单。本站为独立玩家资料站。'
      : 'Phantom Blade Zero support for account, order, and technical issues: reach the official S-GAME customer service form, plus fixes for crashes, saves, and refunds. Independent fan site.',
    path: '/support',
    locale,
  });
}

// 顺序即渲染顺序，序号由 FaqStatic 补零生成 01…05。
const faqItemsZh = [
  {
    id: 'support-faq-1',
    short: '崩溃 / 黑屏',
    q: '首次启动卡加载、黑屏或崩溃？',
    a: '首次启动可能正在编译着色器，先等待完成。之后确认首日更新已安装、游戏位于 SSD、机器达到最低配置，再在平台客户端校验文件并关闭可能冲突的第三方工具。显卡驱动请核对官方当前建议；NVIDIA 不宜一概升级到最新版。仍有问题时记录复现步骤、系统和驱动版本，提交官方客服。',
  },
  {
    id: 'support-faq-2',
    short: '存档丢失',
    q: '存档损坏或丢失，还能恢复吗？',
    a: '先停止覆盖原存档，并备份现有文件。检查平台云存档和本地备份；S-GAME 官方客服页还列出了 Steam 损坏存档的本地备份恢复步骤。请按适用平台的官方说明操作，本站无法查看或恢复你的存档，也不能保证一定能找回。',
  },
  {
    id: 'support-faq-3',
    short: '退款',
    q: '想退款，该找哪里？',
    a: '退款由购买平台处理，开发商和本站都不经手。按你买的渠道走：Steam、PlayStation Store、Epic 各有一套退款政策和申请入口，规则与时限以该平台页面为准。本页不代办退款，也查不到订单状态。',
  },
  {
    id: 'support-faq-4',
    short: '豪华版奖励',
    q: '豪华版奖励没到账？',
    a: '先核对购买平台、所持版本与已安装的升级包。S-GAME 说明预购饰品和外观也可通过游戏进程获得；豪华版专属外观、游戏内设定集与音乐集则应对照豪华版或 Steam 升级包的购买记录。仍有缺失时，附订单信息向官方客服反馈。',
  },
  {
    id: 'support-faq-5',
    short: '还是不行',
    q: '都试过还是不行，本站能做什么？',
    a: '本站是玩家资料站，只能指路，不能处理账号和订单：我们不登录你的账号，看不到订单和存档，也无法代提交或跟进工单。能核实来源的官方信息都标了出处，其余请直接找官方。',
    link: { label: '跳到官方表单 ↓', href: '#official-form' },
  },
];

const faqItemsEn = [
  {
    id: 'support-faq-1',
    short: 'Crash / black screen',
    q: 'Crash, black screen, or stuck on loading?',
    a: 'On first launch, allow shader compilation to finish. Then confirm the day-one update is installed, the game is on an SSD, and your PC meets the minimum requirements. Verify files in your launcher and disable potentially conflicting third-party tools. Check S-GAME’s current driver advice rather than assuming the newest NVIDIA version is best. If it still fails, report reproduction steps, system details, and driver version to official support.',
  },
  {
    id: 'support-faq-2',
    short: 'Lost save',
    q: 'Lost save file — can it be recovered?',
    a: 'Stop before overwriting the current files and make a backup. Check both cloud saves and local backups; S-GAME’s support page describes a Steam-specific local recovery procedure for a corrupted save. Follow the official instructions for your platform. This site cannot inspect or recover your files, and recovery is not guaranteed.',
  },
  {
    id: 'support-faq-3',
    short: 'Refund',
    q: 'I want a refund. Who do I ask?',
    a: 'Refunds go through the store you bought from — not the developer, and not this site. Steam, PlayStation Store, and Epic each have their own refund policy and request flow, and that page is the authority. This site cannot request a refund or look up an order.',
  },
  {
    id: 'support-faq-4',
    short: 'Deluxe rewards',
    q: 'Deluxe edition rewards never arrived?',
    a: 'Check your store, owned edition, and installed upgrade first. S-GAME says the preorder accessory and outfit can also be earned through progression. Compare Deluxe-only outfits, the in-game artbook, and soundtrack with your Deluxe or Steam upgrade purchase record. If purchased content is still missing, send the order details to official support.',
  },
  {
    id: 'support-faq-5',
    short: 'Still stuck',
    q: 'Still stuck — what can this site do?',
    a: 'This is a fan reference site: it can point you to the right place, but it cannot touch accounts or orders. We do not sign in as you, cannot see your order or saves, and cannot submit or follow up on a ticket for you. Anything official we could source is cited; for everything else use the official form.',
    link: { label: 'Jump to the official form ↓', href: '#official-form' },
  },
];

// 追加板块：标题与正文常量（zh/en 双语，渲染顺序即页面顺序）。
const extraTitlesZh = {
  quickAnswers: '常见问题速答',
  channels: '官方支持与社区渠道汇总',
  purchase: '购买、退款与预购问题',
  crashCheck: '启动崩溃与性能自查',
  ask: '仍未解决时如何有效提问',
};

const extraTitlesEn = {
  quickAnswers: 'Phantom Blade Zero support: quick answers',
  channels: 'Official support and community channels',
  purchase: 'Purchases, refunds, and preorder questions',
  crashCheck: 'Startup crashes and performance self-check',
  ask: 'Still stuck? How to ask for help effectively',
};

const quickAnswersZh = [
  '崩溃、黑屏或卡加载：先等着色器编译完成，再校验游戏文件、核对配置与驱动。',
  '存档损坏或丢失：先备份现有文件，再查云存档与本地副本，切勿覆盖原存档。',
  '退款：找购买平台（Steam、PlayStation Store、Epic），不经过客服表单。',
  '豪华版或预购奖励未到账：核对版本与升级包，缺失时附订单信息联系官方客服。',
  '需要人工支持：用上方 S-GAME 官方客服表单，本站不代提交工单。',
];

const quickAnswersEn = [
  'Crash, black screen, or stuck loading: let shader compilation finish, then verify game files and check specs and drivers.',
  'Corrupted or lost save: back up the current files first, then check cloud and local copies — never overwrite the original save.',
  'Refunds: go to the store you bought from (Steam, PlayStation Store, or Epic), not the customer service form.',
  'Missing Deluxe or preorder rewards: check your edition and upgrade, then contact official support with your order details.',
  'Need a human: use the official S-GAME support form above — this site cannot submit tickets for you.',
];

const channelsZh = [
  {
    label: 'S-GAME 官方客服表单',
    href: 'https://pbz.s-game.com/support/zh-CN/',
    desc: '账号、订单与崩溃报告的正式客服渠道',
  },
  {
    label: '官方 X（Twitter）',
    href: 'https://x.com/pbzero_official',
    desc: '发售与补丁的第一手公告',
  },
  {
    label: 'Steam 社区讨论',
    href: 'https://steamcommunity.com/app/4115450/discussions/',
    desc: '玩家互助与已知问题汇总（非官方）',
  },
];

const channelsEn = [
  {
    label: 'S-GAME support form',
    href: 'https://pbz.s-game.com/support/en-US/',
    desc: 'the official customer service contact for accounts, orders, and bug reports',
  },
  {
    label: 'Official X (Twitter)',
    href: 'https://x.com/pbzero_official',
    desc: 'first-hand release and patch announcements',
  },
  {
    label: 'Steam community discussions',
    href: 'https://steamcommunity.com/app/4115450/discussions/',
    desc: 'player help and known-issue threads (unofficial)',
  },
];

const purchaseItemsZh = [
  '本站为免费独立资料站：不出售任何游戏、内容或服务，没有付费墙，也不经手订单；购买行为只发生在你下单的官方商店。',
  '退款找平台：Steam、PlayStation Store、Epic 各有政策与时限，以平台页面为准，本站查不到订单状态。',
  '预购奖励未到账：先核对购买记录与已安装内容，再用官方客服表单反馈并附订单信息。',
  '版本选择疑问：豪华版与标准版的内容差异以官方商店与升级包页面说明为准。',
];

const purchaseItemsEn = [
  'This site is a free, independent reference: nothing is for sale here, there is no paywall, and no order ever passes through us — purchases happen only in official stores.',
  'Refunds go to your store: Steam, PlayStation Store, and Epic each set their own policy and window, and this site cannot look up orders.',
  'Missing preorder bonuses: check your purchase record and installed content first, then report via the official support form with your order details.',
  'Edition questions: the content difference between Standard and Deluxe is defined on the official store and upgrade pages.',
];

const crashStepsZh = [
  '确认首日更新已安装，游戏文件完整（在平台客户端校验），游戏安装在 SSD 上。',
  '核对机器是否达到最低配置；未达标时先降低画质预设，再谈其他优化。',
  '显卡驱动按 S-GAME 官方当前建议核对，不一味升到最新版。',
  '关闭可能与游戏冲突的第三方工具与 Mod，尤其是更新前后新装的。',
  '仍崩溃：清理着色器缓存后重启（Steam 路径 PBZ\\ProjectPBZ\\Saved\\Cache）。',
  '卡顿优先排查：关光追、降预设验证是否为配置瓶颈，并记录帧数与场景，便于客服定位。',
];

const crashStepsEn = [
  'Confirm the day-one update is installed, verify game files in your launcher, and keep the game on an SSD.',
  'Check that your PC meets the minimum requirements; if not, lower presets before anything else.',
  'Compare your GPU driver against S-GAME’s current advice instead of assuming the newest version is best.',
  'Disable third-party tools and mods that may conflict with the game, especially anything installed around a recent update.',
  'Still crashing: clear the shader cache and relaunch (Steam path PBZ\\ProjectPBZ\\Saved\\Cache).',
  'For stuttering: turn off ray tracing and lower presets to rule out a hardware bottleneck, and note the frame rate and scene for support.',
];

const askTipsZh = [
  '一次说清环境：平台（PlayStation / Steam / Epic）、游戏版本号、系统、CPU、GPU 与驱动版本、是否使用 Mod。',
  '描述复现步骤：做了什么、期望什么、实际发生什么，能否稳定复现。',
  '列出已尝试的措施：对照上方自查清单逐条说明，避免客服让你重走一遍。',
  '附上材料：截图、错误文件或日志；官方表单支持图片与 TXT，总大小 10 MB 以内。',
  '选对求助渠道：账号、订单、退款走官方客服表单；经验交流与临时变通可以问社区，但结论以官方回复为准。',
];

const askTipsEn = [
  'Describe your setup in one go: platform (PlayStation / Steam / Epic), game version, OS, CPU, GPU, driver version, and whether mods are involved.',
  'Give reproduction steps: what you did, what you expected, what actually happened, and whether it happens every time.',
  'List what you already tried, against the self-check above, so customer service does not ask you to repeat it.',
  'Attach materials: screenshots, error files, or logs — the official form accepts images and TXT files up to 10 MB in total.',
  'Choose the right channel: accounts, orders, and refunds go to the official customer service form; community spaces are fine for tips and workarounds, but official replies are the authority.',
];

export default async function SupportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const zh = locale === 'zh';
  const officialSupportUrl = `https://pbz.s-game.com/support/${zh ? 'zh-CN' : 'en-US'}/`;
  const extraTitles = zh ? extraTitlesZh : extraTitlesEn;
  const quickAnswers = zh ? quickAnswersZh : quickAnswersEn;
  const supportChannels = zh ? channelsZh : channelsEn;
  const purchaseItems = zh ? purchaseItemsZh : purchaseItemsEn;
  const crashSteps = zh ? crashStepsZh : crashStepsEn;
  const askTips = zh ? askTipsZh : askTipsEn;

  return (
    <PageRoot>
      <PageFrame
        locale={locale}
        activeHref="/support"
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          { label: zh ? '官方客服' : 'Official support', href: '/support' },
        ]}
      >
        <SupportEvents />
        <nav
          aria-label={
            zh ? '常见问题快速入口' : 'Jump to common support answers'
          }
          className="border-site-outline-variant bg-site-surface-container mt-5 grid gap-2 border p-4 sm:grid-cols-2"
        >
          <a
            className="text-site-primary min-h-11 underline underline-offset-4"
            data-player-action="support_topic"
            href="#support-faq-1"
          >
            {zh ? '崩溃、黑屏与卡加载' : 'Crashes, black screens, and loading'}
          </a>
          <a
            className="text-site-primary min-h-11 underline underline-offset-4"
            data-player-action="support_topic"
            href="#support-faq-2"
          >
            {zh ? '存档损坏或丢失' : 'Lost or corrupted saves'}
          </a>
          <a
            className="text-site-primary min-h-11 underline underline-offset-4"
            data-player-action="support_topic"
            href="#support-faq-3"
          >
            {zh ? '退款该找谁' : 'Where to request a refund'}
          </a>
          <a
            className="text-site-primary min-h-11 underline underline-offset-4"
            data-player-action="support_topic"
            href="#support-faq-4"
          >
            {zh ? '豪华版奖励未到账' : 'Missing Deluxe rewards'}
          </a>
        </nav>
        <SectionTitle
          as="h1"
          eyebrow={
            zh
              ? '独立资料站 · 官方客服指路'
              : 'Independent guide · official support link'
          }
          title={
            zh ? '联系《影之刃零》客服' : `${gameConfig.gameFullName} support`
          }
        />
        <p className="site-body-lg text-site-on-surface-variant mt-4 max-w-[70ch]">
          {zh
            ? '《影之刃零》（Phantom Blade Zero）客服支持页：先从五类最常见问题的排查开始——崩溃、存档、退款、豪华版奖励、更新后崩溃；需要人工时，直达 S-GAME 官方客服表单。'
            : 'This Phantom Blade Zero support page collects fixes for the five most common issues — crashes, lost saves, refunds, Deluxe rewards, and post-update crashes — and links to the official S-GAME support form when you need a human.'}
        </p>
        <a
          href="#support-crash-check-heading"
          className="text-site-primary inline-block py-3 underline"
        >
          {zh
            ? '更新后才崩溃？先记录补丁版本，再按顺序排查 →'
            : 'Crashing after a patch? Note the version and run these checks →'}
        </a>
        <p className="site-body-md mt-3">
          <Link
            href="/bug-report"
            className="text-site-primary underline underline-offset-4"
          >
            {zh ? '准备并提交 Bug 报告 →' : 'Prepare a bug report →'}
          </Link>
        </p>
        <p className="site-body-md mt-6">
          <a
            data-player-action="official_support"
            href={officialSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-site-primary inline-flex min-h-11 items-center py-2 underline underline-offset-4"
          >
            {zh
              ? '打开 S-GAME 官方客服表单 ↗'
              : 'Open the S-GAME support form ↗'}
          </a>
        </p>

        <nav
          aria-label={zh ? '客服页面语言' : 'Support page languages'}
          className="border-site-outline-variant mt-7 border-t pt-5"
        >
          <p className="site-label-sm text-site-on-surface-variant mb-2">
            {zh ? '选择客服页面语言' : 'Read this support page in'}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <Link
              href="/support"
              aria-current={zh ? undefined : 'page'}
              className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
            >
              English
            </Link>
            <Link
              href="/zh/support"
              aria-current={zh ? 'page' : undefined}
              className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
            >
              简体中文
            </Link>
            {NEWS_LOCALES.map((other) => (
              <Link
                key={other}
                href={`/${other}/support`}
                className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
              >
                {NEWS_COPY[other].language}
              </Link>
            ))}
          </div>
        </nav>
        <section aria-labelledby="support-faq-heading">
          <h2
            id="support-faq-heading"
            className="site-headline-md text-site-on-surface mt-12"
          >
            {zh ? '先自己排查' : 'Fix it yourself first'}
          </h2>
          <p className="site-body-md text-site-on-surface-variant mt-3">
            {zh
              ? '下面是五类最常见的问题。按顺序排查一遍再提交，能少走一轮往返。'
              : 'Five of the most common cases. Work through them before you file a ticket — it usually saves a round trip.'}
          </p>
          <nav
            aria-label={zh ? '快速定位问题' : 'Jump to a question'}
            className="mt-5 flex flex-wrap gap-2"
          >
            {(zh ? faqItemsZh : faqItemsEn).map((it, i) => (
              <a
                key={it.id}
                href={`#${it.id}`}
                className="site-chip border-site-outline-variant text-site-on-surface-variant hover:border-site-primary hover:text-site-primary inline-flex min-h-9 items-center gap-2 border px-3 no-underline transition-colors"
              >
                <span aria-hidden className="site-data text-site-primary">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{it.short}</span>
              </a>
            ))}
          </nav>
          <FaqStatic items={zh ? faqItemsZh : faqItemsEn} />
        </section>
        <section aria-labelledby="post-update-heading">
          <h2
            id="post-update-heading"
            className="site-headline-md text-site-on-surface mt-12"
          >
            {zh
              ? '更新之后才崩溃或卡顿？'
              : 'Crashes only after a game update?'}
          </h2>
          <p className="site-body-md text-site-on-surface-variant mt-3">
            {zh
              ? 'S-GAME 在 11 月 28 日补丁说明中提醒：更新前移除可能不兼容的第三方 Mod；若更新后仍闪退或卡顿，可清理着色器缓存后重新启动。Steam 路径：'
              : 'S-GAME’s November 28 patch notes advise removing third-party mods before updating, then clearing the shader cache and relaunching if crashes or stuttering persist. Steam path: '}
            <code className="site-data text-site-on-surface">
              PBZ\ProjectPBZ\Saved\Cache
            </code>
            {zh
              ? '（删除该文件夹内的文件）；下次启动时游戏会重新编译着色器。'
              : ' (delete the files inside); shaders will recompile the next time you launch the game.'}
          </p>
          <p className="site-body-md text-site-on-surface-variant mt-3">
            {zh ? '完整条目与出处见' : 'Full notes and the original source:'}{' '}
            <Link
              href={
                zh
                  ? '/zh/guides/news/patch-1-0304629'
                  : '/guides/news/patch-1-0304629'
              }
              className="text-site-primary -my-1 inline-block py-1 underline underline-offset-4"
            >
              {zh ? '11 月 28 日补丁 1.0304629' : 'November 28 patch 1.0304629'}
            </Link>
            {zh ? '。' : '.'}
          </p>
        </section>
        <section aria-labelledby="related-support-heading">
          <h2
            id="related-support-heading"
            className="site-headline-md text-site-on-surface mt-12"
          >
            {zh ? '按问题继续阅读' : 'Continue with the relevant guide'}
          </h2>
          <ul className="site-body-md text-site-on-surface-variant mt-4 list-disc space-y-2 pl-6">
            <li>
              <Link
                href={zh ? '/zh/system-requirements' : '/system-requirements'}
                className="text-site-primary underline underline-offset-4"
              >
                {zh ? '核对 PC 配置需求' : 'Check PC system requirements'}
              </Link>
            </li>
            <li>
              <Link
                href={
                  zh
                    ? '/zh/guides/news/day-one-patch'
                    : '/guides/news/day-one-patch'
                }
                className="text-site-primary underline underline-offset-4"
              >
                {zh
                  ? '查看首日补丁与 NVIDIA 驱动提醒'
                  : 'Read the day-one patch and NVIDIA driver notice'}
              </Link>
            </li>
            <li>
              <Link
                href={
                  zh
                    ? '/zh/guides/news/patch-1-0302256'
                    : '/guides/news/patch-1-0302256'
                }
                className="text-site-primary underline underline-offset-4"
              >
                {zh
                  ? '查看 11 月 4 日补丁与更新后崩溃处理'
                  : 'Read the November 4 patch notes and post-update crash steps'}
              </Link>
            </li>
            <li>
              <Link
                href={
                  zh
                    ? '/zh/guides/guide/deluxe-edition-upgrade'
                    : '/guides/guide/deluxe-edition-upgrade'
                }
                className="text-site-primary underline underline-offset-4"
              >
                {zh
                  ? '核对 Steam 豪华版升级包'
                  : 'Check the Steam Deluxe upgrade contents'}
              </Link>
            </li>
            <li>
              <Link
                href={zh ? '/zh/bug-report' : '/bug-report'}
                className="text-site-primary underline underline-offset-4"
              >
                {zh
                  ? '按 Bug 报告自查清单准备材料'
                  : 'Prepare a bug report with the pre-submit checklist'}
              </Link>
            </li>
          </ul>
        </section>
        <h2 className="site-headline-md text-site-on-surface mt-12">
          {zh ? '仍然需要人工支持？' : 'Still need a human?'}
        </h2>
        <p className="site-body-md text-site-on-surface-variant mt-3">
          {zh
            ? '上面的排查没解决，就用官方表单。本站为非官方玩家资料站，无法访问玩家账号，也查不到订单与存档，不能代提交或跟进工单。'
            : 'If none of that worked, use the official form. This site is an independent fan reference: it cannot access player accounts, view orders or saves, or submit tickets on your behalf.'}
        </p>
        <a
          id="official-form"
          data-player-action="official_support"
          href={officialSupportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-site-primary text-site-on-primary mt-8 inline-flex px-5 py-3 font-semibold"
        >
          {zh ? '打开 S-GAME 官方客服表单' : 'Open S-GAME support form'}
        </a>
        <h2 className="site-headline-md text-site-on-surface mt-12">
          {zh ? '提交前准备' : 'Before submitting'}
        </h2>
        <ul className="site-body-md text-site-on-surface-variant mt-4 list-disc space-y-3 pl-6">
          <li>
            {zh
              ? '选择对应平台（PlayStation、Steam 或 Epic Games Store），并填写可联系的邮箱。'
              : 'Select the relevant platform (PlayStation, Steam, or Epic Games Store) and provide a reply email.'}
          </li>
          <li>
            {zh
              ? '用不超过 500 个字符描述问题；可附截图、TXT 文件、错误文件或系统日志。'
              : 'Describe the issue in up to 500 characters. The form accepts screenshots, TXT files, error files, and system logs.'}
          </li>
          <li>
            {zh
              ? '附件总大小不超过 10 MB。提交前请检查文件中是否含有不希望分享的个人信息。'
              : 'Attachments must total no more than 10 MB. Check files for personal information before sending.'}
          </li>
        </ul>
        <p className="site-body-md text-site-on-surface-variant mt-6">
          {zh
            ? '个人信息如何处理，请阅读'
            : 'For information about personal data processing, see the'}{' '}
          <a
            data-player-action="official_support"
            href={officialSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-site-primary -my-1 inline-block py-1 underline underline-offset-4"
          >
            {zh
              ? '官方客服页面及隐私说明'
              : 'official support page and privacy notice'}
          </a>
          {zh ? '。' : '.'}
        </p>
        <h2 className="site-headline-md text-site-on-surface mt-12">
          {zh ? '官方渠道' : 'Official channels'}
        </h2>
        <p className="site-body-md text-site-on-surface-variant mt-3">
          {zh
            ? '客服表单处理账号与游戏问题。公告、版本、购买这些事，下面几个官方渠道更直接。'
            : 'The support form handles account and game issues. For announcements, versions and purchases, these official channels are more direct.'}
        </p>
        <ul className="mt-5 list-disc space-y-3 pl-6">
          {(zh
            ? [
                {
                  label: '官方网站（中文）',
                  href: 'https://pbz.s-game.cn/zh-CN/',
                  desc: '官方公告与商店入口',
                },
                {
                  label: '官方网站（英文）',
                  href: 'https://pbz.s-game.com/',
                  desc: '英文公告与商店入口',
                },
                {
                  label: 'Steam 商店页',
                  href: 'https://store.steampowered.com/app/4115450/Phantom_Blade_Zero/',
                  desc: '购买入口与版本更新',
                },
                {
                  label: '官方 X（Twitter）',
                  href: 'https://x.com/pbzero_official',
                  desc: '发售与补丁的官方发布',
                },
              ]
            : [
                {
                  label: 'Official site (English)',
                  href: 'https://pbz.s-game.com/',
                  desc: 'announcements and storefront',
                },
                {
                  label: 'Official site (Chinese)',
                  href: 'https://pbz.s-game.cn/zh-CN/',
                  desc: 'Chinese announcements and storefront',
                },
                {
                  label: 'Steam store page',
                  href: 'https://store.steampowered.com/app/4115450/Phantom_Blade_Zero/',
                  desc: 'purchase and patch notes',
                },
                {
                  label: 'Official X (Twitter)',
                  href: 'https://x.com/pbzero_official',
                  desc: 'release and patch announcements',
                },
              ]
          ).map((c) => (
            <li key={c.href} className="site-body-md">
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-site-on-surface hover:text-site-primary underline underline-offset-4"
              >
                {c.label}
              </a>
              <span className="text-site-on-surface-variant"> — {c.desc}</span>
            </li>
          ))}
        </ul>
        <section aria-labelledby="support-quick-answers-heading">
          <h2
            id="support-quick-answers-heading"
            className="site-headline-md text-site-on-surface mt-12"
          >
            {extraTitles.quickAnswers}
          </h2>
          <p className="site-body-md text-site-on-surface-variant mt-3">
            {zh
              ? '只想要答案的话看这里：下面每条一句话给结论，命中了再到上方对应板块细看排查步骤。'
              : 'Short on time? Each line below is a one-sentence answer; if one matches your case, scroll up to the matching section for the full steps.'}
          </p>
          <ul className="site-body-md text-site-on-surface-variant mt-4 list-disc space-y-2 pl-6">
            {quickAnswers.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="support-channels-heading">
          <h2
            id="support-channels-heading"
            className="site-headline-md text-site-on-surface mt-12"
          >
            {extraTitles.channels}
          </h2>
          <p className="site-body-md text-site-on-surface-variant mt-3">
            {zh
              ? '客服与求助渠道按可信度分层：官方渠道才能处理账号、订单与崩溃报告；Reddit、Discord 等社区渠道适合交流经验与临时变通，信息需自行甄别。'
              : 'Where to turn, by trust level: only official channels can touch accounts, orders, or crash reports. Community spaces such as Reddit and Discord are good for player experience and workarounds — verify anything important against official sources before acting on it.'}
          </p>
          <ul className="mt-5 list-disc space-y-3 pl-6">
            {supportChannels.map((c) => (
              <li key={c.label} className="site-body-md">
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-site-on-surface hover:text-site-primary underline underline-offset-4"
                >
                  {c.label}
                </a>
                <span className="text-site-on-surface-variant">
                  {' '}
                  — {c.desc}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="support-purchase-heading">
          <h2
            id="support-purchase-heading"
            className="site-headline-md text-site-on-surface mt-12"
          >
            {extraTitles.purchase}
          </h2>
          <p className="site-body-md text-site-on-surface-variant mt-3">
            {zh
              ? '本站为免费独立资料站：不出售任何游戏、内容或服务，没有付费墙，也不经手订单；购买与退款只发生在你下单的商店。'
              : 'This site is a free, independent reference: nothing is for sale here, there is no paywall, and no order ever passes through us — purchases and refunds live entirely with the store you bought from.'}
          </p>
          <ul className="site-body-md text-site-on-surface-variant mt-4 list-disc space-y-2 pl-6">
            {purchaseItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="support-crash-check-heading">
          <h2
            id="support-crash-check-heading"
            className="site-headline-md text-site-on-surface mt-12"
          >
            {extraTitles.crashCheck}
          </h2>
          {!zh && (
            <Link
              className="text-site-primary inline-block py-3 underline"
              href="/support/ps5-crashing"
            >
              Playing on PS5? Check disc, download and save issues →
            </Link>
          )}
          <p className="site-body-md text-site-on-surface-variant mt-3">
            {zh
              ? '找客服之前，按顺序过一遍这份清单：多数启动崩溃与性能问题都能在自查中定位，也让你提交工单时信息更完整。'
              : 'Run this list in order before you contact support: most startup crashes and performance issues can be located without a ticket, and it makes any ticket you do file far more useful.'}
          </p>
          <ol className="site-body-md text-site-on-surface-variant mt-4 list-decimal space-y-2 pl-6">
            {crashSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="support-ask-heading">
          <h2
            id="support-ask-heading"
            className="site-headline-md text-site-on-surface mt-12"
          >
            {extraTitles.ask}
          </h2>
          <p className="site-body-md text-site-on-surface-variant mt-3">
            {zh
              ? '自查无果再求助：无论找官方客服还是在社区发帖，第一条消息就把信息给全，能省掉大部分往返。'
              : 'If the self-help above did not fix it, ask once and ask well: a complete first message saves most of the back-and-forth, whether you are filling in the official customer service form or posting for community help.'}
          </p>
          <ul className="site-body-md text-site-on-surface-variant mt-4 list-disc space-y-2 pl-6">
            {askTips.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="site-body-md mt-4">
            <a
              href="#official-form"
              className="text-site-primary underline underline-offset-4"
            >
              {zh
                ? '跳到 S-GAME 官方客服表单 ↑'
                : 'Jump to the S-GAME support form ↑'}
            </a>
          </p>
        </section>
      </PageFrame>
    </PageRoot>
  );
}
