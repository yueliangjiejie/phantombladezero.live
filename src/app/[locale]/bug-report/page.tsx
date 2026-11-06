import Link from 'next/link';
import { ArticleFeedback } from '@/components/site/ArticleFeedback';
import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { SectionTitle } from '@/components/site/ui';
import { setRequestLocale } from 'next-intl/server';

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
    titleAbsolute: zh
      ? '影之刃零 Bug 反馈：如何提交有效的错误报告'
      : 'Phantom Blade Zero Bug Report: How to Report a Bug',
    description: zh
      ? '《影之刃零》游戏内疑似 Bug 的提交前自查清单：版本、平台、复现步骤与截图，并指向 S-GAME 官方支持表单。本站不代提交。'
      : 'A pre-submit checklist for suspected in-game Phantom Blade Zero bugs — build, platform, reproduction steps, and screenshots — plus a link to the official S-GAME support form. This site does not submit reports for you.',
    path: '/bug-report',
    locale,
  });
}

export default async function BugReportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const zh = locale === 'zh';
  const officialSupportUrl = `https://pbz.s-game.com/support/${zh ? 'zh-CN' : 'en-US'}/`;
  const supportHref = zh ? '/zh/support' : '/support';

  return (
    <PageRoot>
      <PageFrame
        locale={locale}
        activeHref="/support"
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          {
            label: zh ? '官方客服' : 'Official support',
            href: '/support',
          },
          { label: zh ? 'Bug 报告' : 'Bug report', href: '/bug-report' },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={
            zh
              ? '提交前自查 · 官方表单指路'
              : 'Bug report · pre-submit checklist'
          }
          title={
            zh
              ? '影之刃零 Bug 反馈：如何提交有效的错误报告'
              : 'Phantom Blade Zero bug report: how to report a bug'
          }
        />
        <p className="site-body-lg text-site-on-surface-variant mt-4 max-w-[70ch]">
          {zh
            ? '遇到疑似游戏内 Bug，先按下面的清单把信息备齐，再交给 S-GAME 官方支持表单。本站是独立玩家资料站，不代提交，也不处理账号与订单。'
            : 'If you hit a suspected in-game bug, gather the details below first, then send them through the official S-GAME support form. This is an independent fan reference: it does not submit reports or handle accounts and orders.'}
        </p>
        <nav
          aria-label={zh ? '页面语言' : 'Page language'}
          className="border-site-outline-variant mt-7 border-t pt-5"
        >
          <p className="site-label-sm text-site-on-surface-variant mb-2">
            {zh ? '选择页面语言' : 'Read this page in'}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <Link
              href="/bug-report"
              aria-current={zh ? undefined : 'page'}
              className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
            >
              English
            </Link>
            <Link
              href="/zh/bug-report"
              aria-current={zh ? 'page' : undefined}
              className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
            >
              简体中文
            </Link>
          </div>
        </nav>

        <section aria-labelledby="before-you-report">
          <h2
            id="before-you-report"
            className="site-headline-md text-site-on-surface mt-12 scroll-mt-6"
          >
            {zh ? '提交前先自查' : 'Before you report'}
          </h2>
          <p className="site-body-md text-site-on-surface-variant mt-4 max-w-[70ch]">
            {zh
              ? '下面每一项都是玩家自己就能准备的信息。凑齐再提交，能让官方一次看懂问题发生在哪。'
              : 'Everything below is information you can collect yourself. Having it ready helps the official team see where the problem starts on the first read.'}
          </p>
          <ul className="site-body-md text-site-on-surface-variant mt-4 list-disc space-y-3 pl-6">
            <li>
              <strong className="text-site-on-surface">
                {zh ? '游戏版本 / 补丁号' : 'Game build / patch number'}
              </strong>
              {zh
                ? '：在标题画面、暂停菜单或平台客户端里找到完整版本串并整串记下，例如形如 '
                : ': copy the full build string from the title screen, pause menu, or launcher and keep it intact — a string shaped like '}
              <span className="max-w-full [overflow-wrap:anywhere]">
                1.0.0.12345
              </span>
              {zh ? ' 的版本号（仅示意格式）。' : ' (format example only). '}
              {zh ? '另外先' : 'First, '}
              <Link
                href={
                  zh ? '/zh/support#support-faq-1' : '/support#support-faq-1'
                }
                className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
              >
                {zh
                  ? '排除已知的崩溃 / 存档 / 退款类常见问题'
                  : 'rule out the known crash, save, and refund FAQs'}
              </Link>
              {zh ? '。' : '.'}
            </li>
            <li>
              <strong className="text-site-on-surface">
                {zh ? '平台（PC / PS5）' : 'Platform (PC / PS5)'}
              </strong>
              {zh
                ? '：写明问题发生在 PC 还是 PS5；PC 再补上是哪个商店客户端。'
                : ': say whether it happened on PC or PS5, and on PC which store launcher you were using.'}
            </li>
            <li>
              <strong className="text-site-on-surface">
                {zh ? '能否稳定复现' : 'Reproducibility'}
              </strong>
              {zh
                ? '：每次都出现、偶尔出现，还是只出现过一次。'
                : ': does it happen every time, sometimes, or only once?'}
            </li>
            <li>
              <strong className="text-site-on-surface">
                {zh ? '复现步骤' : 'Reproduction steps'}
              </strong>
              {zh
                ? '：从进入游戏开始，按顺序列出触发问题前做的每一步，直到问题出现。'
                : ': from launching the game, list each step in order up to the moment the problem appears.'}
            </li>
            <li>
              <strong className="text-site-on-surface">
                {zh ? '发生时间点' : 'When it happened'}
              </strong>
              {zh
                ? '：记下具体场景、任务或章节，以及大致的游玩时间或存档进度。'
                : ': note the area, quest, or chapter, and roughly how far into the session or save you were.'}
            </li>
            <li>
              <strong className="text-site-on-surface">
                {zh ? '截图或录屏' : 'Screenshot or clip'}
              </strong>
              {zh
                ? '：留一张能看到问题本身的截图，或一小段能重放触发过程的录屏。'
                : ': keep a screenshot that shows the problem itself, or a short clip that replays the trigger.'}
            </li>
            <li className="max-w-full [overflow-wrap:anywhere]">
              <strong className="text-site-on-surface">
                {zh ? '错误提示原文' : 'Exact error text'}
              </strong>
              {zh
                ? '：把弹窗或日志里的报错文字整段照抄，不要改写成「游戏报错了」；字母数字连成的长串也原样保留。'
                : ': copy the message from the dialog or log verbatim instead of paraphrasing it as "the game errored"; keep long strings of letters and numbers intact.'}
            </li>
          </ul>
        </section>

        <section aria-labelledby="send-to-official">
          <h2
            id="send-to-official"
            className="site-headline-md text-site-on-surface mt-12 scroll-mt-6"
          >
            {zh ? '提交给官方' : 'Send it to the official team'}
          </h2>
          <p className="site-body-md text-site-on-surface-variant mt-4 max-w-[70ch]">
            {zh
              ? '本站不代提交。备好上面的信息后，用 S-GAME 官方支持表单提交；表单字段与处理流程以官方页面为准。'
              : 'This site does not submit reports for you. With the details above ready, use the official S-GAME support form; its fields and handling process are defined on the official page.'}
          </p>
          <a
            id="official-form"
            href={officialSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-site-primary text-site-on-primary mt-8 inline-flex w-full justify-center px-5 py-3 font-semibold sm:w-auto"
          >
            {zh ? '打开 S-GAME 官方支持表单' : 'Open the S-GAME support form'}{' '}
            <span aria-hidden="true">↗</span>
            <span className="sr-only">
              {zh ? '（在新标签页打开）' : ' (opens in a new tab)'}
            </span>
          </a>
        </section>

        <section aria-labelledby="what-this-site-does">
          <h2
            id="what-this-site-does"
            className="site-headline-md text-site-on-surface mt-12 scroll-mt-6"
          >
            {zh ? '本站能做什么' : 'What this site can and cannot do'}
          </h2>
          <p className="site-body-md text-site-on-surface-variant mt-4 max-w-[70ch]">
            {zh
              ? '本站是独立玩家资料站：不代提交 Bug、不建工单、不跟进处理进度，也看不到你的账号、订单或存档。我们能做的是把官方入口和自查清单整理清楚；如果发现本站资料写错了，请用下面的内容反馈告诉我们。'
              : 'This is an independent fan reference: it does not submit bugs, open tickets, follow up on progress, or have access to your account, orders, or saves. What it can do is keep the official entry point and this checklist straight. If you spot an error in our reference, use the content feedback below to tell us.'}
          </p>
        </section>

        <ArticleFeedback articleSlug="bug-report" locale={locale} />

        <p className="site-body-md mt-10">
          <Link
            href={supportHref}
            className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {zh ? '← 返回官方客服页' : '← Back to official support'}
          </Link>
        </p>
      </PageFrame>
    </PageRoot>
  );
}
