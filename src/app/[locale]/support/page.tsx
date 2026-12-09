import { AdsterraTopBanner } from '@/components/site/AdsterraAdSlots';
import { FaqStatic } from '@/components/site/FaqStatic';
import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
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

export default async function SupportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const zh = locale === 'zh';
  const officialSupportUrl = `https://pbz.s-game.com/support/${zh ? 'zh-CN' : 'en-US'}/`;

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
        <nav
          aria-label={
            zh ? '常见问题快速入口' : 'Jump to common support answers'
          }
          className="border-site-outline-variant bg-site-surface-container mt-5 grid gap-2 border p-4 sm:grid-cols-2"
        >
          <a
            className="text-site-primary min-h-11 underline underline-offset-4"
            href="#support-faq-1"
          >
            {zh ? '崩溃、黑屏与卡加载' : 'Crashes, black screens, and loading'}
          </a>
          <a
            className="text-site-primary min-h-11 underline underline-offset-4"
            href="#support-faq-2"
          >
            {zh ? '存档损坏或丢失' : 'Lost or corrupted saves'}
          </a>
          <a
            className="text-site-primary min-h-11 underline underline-offset-4"
            href="#support-faq-3"
          >
            {zh ? '退款该找谁' : 'Where to request a refund'}
          </a>
          <a
            className="text-site-primary min-h-11 underline underline-offset-4"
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
        <p className="site-body-md text-site-on-surface-variant mt-3">
          {zh
            ? '也常被搜作：phantom blade zero support、影之刃零 客服、PBZ support、S-GAME 客服表单、官方 bug 反馈入口。'
            : 'Also searched as: phantom blade zero support, PBZ support, S-GAME support form, Phantom Blade Zero contact, report a bug.'}
        </p>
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
        <AdsterraTopBanner />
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
              ? 'S-GAME 在 11 月 4 日补丁说明里给了两步：先移除可能与本次更新不兼容的第三方 Mod；若仍崩溃或卡顿，清理游戏着色器缓存后重新启动。Steam 路径：'
              : 'S-GAME’s November 4 patch notes give two steps: remove third-party mods that may be incompatible with the update, then clear the shader cache and relaunch if crashes or stuttering persist. Steam path: '}
            <code className="site-data text-site-on-surface">
              PBZ\ProjectPBZ\Saved\Cache
            </code>
            {zh
              ? '（删除该文件夹内的文件）。未开启光追时，更新后首次启动重新编译一次着色器属于官方说明的正常现象。'
              : ' (delete the files inside). With ray tracing off, a one-time shader recompile on the first launch after that patch is expected.'}
          </p>
          <p className="site-body-md text-site-on-surface-variant mt-3">
            {zh ? '完整条目与出处见' : 'Full notes and the original source:'}{' '}
            <Link
              href={
                zh
                  ? '/zh/guides/news/patch-1-0302256'
                  : '/guides/news/patch-1-0302256'
              }
              className="text-site-primary -my-1 inline-block py-1 underline underline-offset-4"
            >
              {zh ? '11 月 4 日补丁 1.0302256' : 'November 4 patch 1.0302256'}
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
      </PageFrame>
    </PageRoot>
  );
}
