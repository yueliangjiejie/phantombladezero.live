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

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const DESCRIPTION = `Contact ${gameConfig.domain} with a correction to a cited source or a problem with this website.`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildPageMetadata({
    titleTopic: locale === 'zh' ? '联系本站' : 'Contact',
    description:
      locale === 'zh'
        ? '联系本站，反馈官方来源链接错误、资料更正或网站故障。'
        : DESCRIPTION,
    path: '/contact',
    locale,
    noIndex: true,
  });
}

export default async function ContactPage({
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
        activeHref="/contact"
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          { label: zh ? '联系本站' : 'Contact', href: '/contact' },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={zh ? '联系' : 'Contact'}
          title={
            zh ? `联系 ${gameConfig.domain}` : `Contact ${gameConfig.domain}`
          }
        />
        <p className="site-body-lg text-site-on-surface-variant max-w-[70ch]">
          {zh
            ? '欢迎报告本站页面中的来源链接错误、信息更正或网站故障。请附上页面地址和可公开核实的来源。游戏账号、购买或运行问题请使用 S-GAME 官方客服表单；本站无法处理游戏内问题。'
            : 'Report a broken source link, factual correction, or problem with this website. Include the page URL and a source that can be checked publicly. For game account, purchase, or technical issues, use S-GAME’s official support form; this site cannot handle in-game issues.'}
        </p>

        <div className="border-site-outline-variant bg-site-surface-container mt-8 rounded-lg border p-6">
          <p className="site-label-sm text-site-on-surface-variant">
            {zh ? '电子邮箱' : 'Email'}
          </p>
          {/* `overflow-wrap: anywhere` is the load-bearing part: the address is
              one unbreakable token, so an inline-block's min-content width
              (343px) exceeded the 327px the card had left and pushed the whole
              document 17px sideways. `break-words` does NOT fix that — it does
              not lower the intrinsic min-content width. The <wbr> gives the
              browser a preferred break point right after the "@". */}
          <a
            className="site-headline-md text-site-on-surface hover:text-site-primary mt-2 inline-block max-w-full [overflow-wrap:anywhere]"
            href={`mailto:${gameConfig.contactEmail}`}
          >
            {(() => {
              const [local, domain] = (gameConfig.contactEmail ?? '').split(
                '@'
              );
              return (
                <>
                  {local}
                  <wbr />@{domain}
                </>
              );
            })()}
          </a>
        </div>

        <h2 className="site-headline-md text-site-on-surface mt-12">
          {zh ? '更正建议请附上' : 'For a correction, include'}
        </h2>
        <ul className="site-body-md text-site-on-surface-variant mt-3 list-disc space-y-2 pl-6">
          <li>
            {zh
              ? '需要更正的本站页面链接。'
              : 'The URL of the page that needs correction.'}
          </li>
          <li>
            {zh
              ? '对应的官方公告或商店来源链接，以及发布日期（如有）。'
              : 'The official announcement or store link, with its publication date if available.'}
          </li>
          <li>
            {zh
              ? '如反馈网站故障，请描述问题及复现步骤。'
              : 'For a website issue, describe the problem and how to reproduce it.'}
          </li>
        </ul>
        <p className="site-body-md text-site-on-surface-variant mt-6">
          {zh ? '游戏问题请前往' : 'For game issues, visit'}{' '}
          <Link
            href="/support"
            className="text-site-primary -my-1 inline-block py-1 underline underline-offset-4"
          >
            {zh ? '官方客服说明' : 'official support information'}
          </Link>
          。
        </p>
      </PageFrame>
    </PageRoot>
  );
}
