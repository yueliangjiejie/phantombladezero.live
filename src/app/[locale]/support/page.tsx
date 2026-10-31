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
      ? '通过 S-GAME 官方客服表单提交《影之刃零》问题。'
      : 'Submit Phantom Blade Zero issues through the official S-GAME support form.',
    path: '/support',
    locale,
  });
}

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
        <a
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
