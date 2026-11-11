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

const DESCRIPTION = `About ${gameConfig.domain} — an independent ${gameConfig.gameFullName} reference with cited official sources and dated preview coverage.`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildPageMetadata({
    titleTopic: locale === 'zh' ? '关于本站' : 'About',
    description: DESCRIPTION,
    path: '/about',
    locale,
  });
}

export default async function AboutPage({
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
        activeHref="/about"
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          { label: zh ? '关于本站' : 'About', href: '/about' },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={zh ? '关于本站' : 'About'}
          title={
            zh ? `关于 ${gameConfig.domain}` : `About ${gameConfig.domain}`
          }
        />
        <p className="site-body-lg text-site-on-surface-variant max-w-[70ch]">
          {zh
            ? `${gameConfig.domain} 是独立的《影之刃零》非官方资料站。我们整理公开的官方信息，并对历史实机演示标注原始日期。本站与 S-GAME 无隶属、背书或赞助关系。`
            : `${gameConfig.domain} is an independent, unofficial reference site for ${gameConfig.gameFullName}. We organize public official information and label historical gameplay previews with their original dates. We are not affiliated with, endorsed by, or sponsored by S-GAME.`}
        </p>

        <h2 className="site-headline-md text-site-on-surface mt-12">
          {zh ? '资料来源与边界' : 'Sources and limits'}
        </h2>
        <ul className="site-body-md text-site-on-surface-variant mt-3 max-w-[70ch] list-disc space-y-3 pl-6">
          <li>
            {zh
              ? '游戏发售、平台、版本内容与 PC 配置等事实链接到 S-GAME 官方页面，并标明公告日期。'
              : 'Facts such as release, platforms, editions, and PC requirements link to S-GAME pages and include publication dates.'}
          </li>
          <li>
            {zh
              ? '旧实机演示只说明当时公开展示的内容，不据此推断正式版招式、数值、掉落或通关打法。'
              : 'Older gameplay previews describe what was shown at the time; they are not used to infer final-release moves, stats, drops, or boss strategies.'}
          </li>
          <li>
            {zh
              ? '没有官方依据或可复核实机证据时，不编造武器属性、掉落位置、排行榜或性能认证。'
              : 'We do not invent weapon stats, drop locations, tier rankings, or performance certifications without official sources or reproducible in-game evidence.'}
          </li>
          <li>
            {zh
              ? '页面的“最近核对”表示核对了所列来源页面，不表示该条目已经在游戏正式版中实测。'
              : 'A “source reviewed” date means the linked source was checked; it does not mean the claim was tested in the final game.'}
          </li>
        </ul>

        <h2 className="site-headline-md text-site-on-surface mt-12">
          {zh ? '官方来源' : 'Official source'}
        </h2>
        <p className="site-body-md text-site-on-surface-variant mt-3 max-w-[70ch]">
          {zh
            ? '游戏新闻、公告和产品资料请以'
            : 'For game news, announcements, and product information, refer to'}{' '}
          <a
            href="https://pbz.s-game.com/zh-CN/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-site-primary -my-1 inline-block py-1 underline underline-offset-4"
          >
            S-GAME 官方中文网站
          </a>
          。
          {zh
            ? '《影之刃零》及相关标识的权利归属以官方页面声明为准。'
            : 'Rights to Phantom Blade Zero and related marks are as stated on the official site.'}
        </p>
      </PageFrame>
    </PageRoot>
  );
}
