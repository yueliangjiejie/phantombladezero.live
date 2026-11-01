import { FaqStatic } from '@/components/site/FaqStatic';
import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { SectionTitle } from '@/components/site/ui';
import { setRequestLocale } from 'next-intl/server';

import { gameConfig } from '@/config/game';
import { locales } from '@/config/locale';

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
    titleTopic: zh ? '官方客服' : 'Official support',
    description: zh
      ? '《影之刃零》非官方资料站：崩溃、存档、退款与豪华版权益的常见问题自助排查，附 S-GAME 官方客服入口。'
      : 'Troubleshoot Phantom Blade Zero crashes, saves, refunds and Deluxe rewards — then reach S-GAME official support if you still need help.',
    path: '/support',
    locale,
  });
}

// 顺序即渲染顺序，序号由 FaqStatic 补零生成 01…05。
// 文案定稿见 方案-supportFAQ-内容.md §2 / §3，不要在此"顺手优化"措辞。
const faqItemsZh = [
  {
    q: '一启动就崩、黑屏或卡加载？',
    a: '先按顺序排查，别急着重装：先在平台客户端校验游戏文件完整性，再更新显卡驱动与系统，然后确认机器达到官方配置，最后关掉覆盖层和超频再试。PS5 先把系统更新装完。仍然崩，就用下面的表单提交，附上显卡型号和崩溃发生的时间。',
  },
  {
    q: '存档丢了还能找回吗？',
    a: '本站看不到你的存档，能不能找回取决于购买平台的云同步记录。先在平台里确认云存档开了、也同步完成（Steam 属性页、PS5 存档数据设置、Epic 设置都能看到）。如果提示冲突，先备份本地文件再选；从没同步过、本地也没备份，通常就找不回。',
  },
  {
    q: '想退款，该找哪里？',
    a: '退款由购买平台处理，开发商和本站都不经手。按你买的渠道走：Steam、PlayStation Store、Epic 各有一套退款政策和申请入口，规则与时限以该平台页面为准。本页不代办退款，也查不到订单状态。',
  },
  {
    q: '豪华版奖励没到账？',
    a: '先分清是预购赠品，还是豪华版内容。预购赠品官方说明也能通过游戏进程获得，没看到多半是还没推进到那一步；豪华版的服装、游戏内设定集和音乐集只随豪华版或 Steam 升级包发放，标准版本来就没有。都有购买记录却仍没有，带订单号提交官方表单。',
  },
  {
    q: '都试过还是不行，本站能做什么？',
    a: '本站是玩家资料站，只能指路，不能处理账号和订单：我们不登录你的账号，看不到订单和存档，也无法代提交或跟进工单。能核实来源的官方信息都标了出处，其余请直接找官方。',
    link: { label: '跳到官方表单 ↓', href: '#official-form' },
  },
];

const faqItemsEn = [
  {
    q: 'Crash, black screen, or stuck on loading?',
    a: 'Work through these before reinstalling: verify the game files in your launcher, then update your GPU driver and OS, check the official PC requirements, and finally turn off overlays and any overclock. On PS5, install the pending system update first. Still crashing? Use the form below with your GPU model and when it happened.',
  },
  {
    q: 'Lost save file — can it be recovered?',
    a: "This site cannot see your saves — whether they come back depends on your platform's cloud sync. Check cloud saves are on and have finished syncing (Steam properties, PS5 saved data settings, Epic settings). If you get a conflict prompt, back up local files first — never synced plus no local backup usually means gone.",
  },
  {
    q: 'I want a refund. Who do I ask?',
    a: 'Refunds go through the store you bought from — not the developer, and not this site. Steam, PlayStation Store, and Epic each have their own refund policy and request flow, and that page is the authority. This site cannot request a refund or look up an order.',
  },
  {
    q: 'Deluxe edition rewards never arrived?',
    a: 'First work out which kind is missing. Official notes say the preorder accessory and outfit can also be earned through game progression, so most are just not unlocked yet. The Deluxe outfits, in-game artbook, and in-game soundtrack come only with Deluxe or the Steam upgrade pack. If your record has them and the game does not, send the order number.',
  },
  {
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
        <SectionTitle
          as="h1"
          eyebrow={zh ? '官方帮助' : 'Official help'}
          title={
            zh ? '联系《影之刃零》客服' : `${gameConfig.gameFullName} support`
          }
        />
        <p className="site-body-lg text-site-on-surface-variant mt-4 max-w-[70ch]">
          {zh
            ? '账号、购买、平台故障或游戏运行问题，请使用 S-GAME 官方客服表单。本站为非官方玩家资料站，无法访问玩家账号或处理订单。'
            : 'For account, purchase, platform, or game issues, use the official S-GAME support form. This is an independent fan reference and cannot access player accounts or handle orders.'}
        </p>
        <p className="site-body-md mt-6">
          <a
            href="#official-form"
            className="text-site-primary -my-1 inline-block py-1 underline underline-offset-4"
          >
            {zh ? '直接跳到官方表单 ↓' : 'Skip straight to the official form ↓'}
          </a>
        </p>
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
          <FaqStatic items={zh ? faqItemsZh : faqItemsEn} />
        </section>
        <h2 className="site-headline-md text-site-on-surface mt-12">
          {zh ? '仍然需要人工支持？' : 'Still need a human?'}
        </h2>
        <p className="site-body-md text-site-on-surface-variant mt-3">
          {zh
            ? '上面的排查没解决，就用官方表单。'
            : 'If none of that worked, use the official form.'}
        </p>
        <a
          id="official-form"
          href="https://pbz.s-game.com/support/zh-CN/"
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
            href="https://pbz.s-game.com/support/zh-CN/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-site-primary -my-1 inline-block py-1 underline underline-offset-4"
          >
            {zh
              ? '官方客服页面及隐私说明'
              : 'official support page and privacy notice'}
          </a>
          。
        </p>
      </PageFrame>
    </PageRoot>
  );
}
