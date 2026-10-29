import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { FaqAccordion, SectionTitle } from '@/components/site/ui';
import { setRequestLocale } from 'next-intl/server';

import { gameConfig } from '@/config/game';
import { locales } from '@/config/locale';

// force-static: SiteShell renders a footer column from getGuideCategories(),
// which reads the filesystem at call time. On Cloudflare Workers there is no fs
// at runtime, so this page must be pre-rendered — otherwise it is served as a
// runtime render and the guides footer/nav silently comes back empty.
// Pair with staticAssetsIncrementalCache in open-next.config.ts.
export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const DESCRIPTION = `Frequently asked questions about ${gameConfig.gameFullName}: releases, system requirements, and how this guide site works.`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildPageMetadata({
    titleTopic: 'FAQ',
    description: DESCRIPTION,
    path: '/faq',
    locale,
  });
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <PageRoot>
      <PageFrame
        activeHref="/faq"
        breadcrumbs={[
          { label: locale === 'zh' ? '首页' : 'Home', href: '/' },
          { label: locale === 'zh' ? '常见问题' : 'FAQ', href: '/faq' },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={locale === 'zh' ? '常见问题' : 'FAQ'}
          title={
            locale === 'zh'
              ? '影之刃零常见问题'
              : `${gameConfig.gameFullName} FAQ`
          }
        />

        <FaqAccordion
          items={
            locale === 'zh'
              ? [
                  {
                    q: '《影之刃零》已经发售了吗？',
                    a: `已于 ${gameConfig.eaLaunchDate} 发售。本指南目前记录的版本为 v${gameConfig.gameVersion}。`,
                  },
                  {
                    q: '本站资料来自哪里？',
                    a: '资料仅依据游戏内画面和官方公告。我们不会把其他游戏或版本的数据当作当前数据，也不会采用未经核实的传闻。尚未确认的内容会标记为待核实。',
                  },
                  {
                    q: '本站多久更新一次？',
                    a: '每次重要更新后都会尽快复核；每篇页面会注明最近核对所依据的游戏版本。',
                  },
                  {
                    q: '我可以投稿吗？',
                    a: '可以。请通过“联系”页面提交游戏内数据截图或更正建议。',
                  },
                  {
                    q: `本站与 ${gameConfig.disclaimer.publisher} 有关联吗？`,
                    a: `没有。${gameConfig.domain} 是非官方玩家站；官方网站为 pbz.s-game.com。${gameConfig.disclaimer.trademarkOwners}`,
                  },
                ]
              : [
                  {
                    q: `Is ${gameConfig.gameFullName} out?`,
                    a: `${gameConfig.gameFullName} launched on ${gameConfig.eaLaunchDate}. This site currently tracks version v${gameConfig.gameVersion}.`,
                  },
                  {
                    q: 'Where do your facts come from?',
                    a: 'Only from the in-game screens and official announcements. We never use values from a different game or version, or community rumours. If a value is missing, the page shows [TBD] until verified.',
                  },
                  {
                    q: 'How often do you update?',
                    a: 'Each major update gets reviewed within a few days, and every page is stamped with the version it was last validated against.',
                  },
                  {
                    q: 'Can I contribute?',
                    a: 'Yes — see /contact for the email address. We accept screenshots of in-game data and corrections.',
                  },
                  {
                    q: `Is this site affiliated with ${gameConfig.disclaimer.publisher}?`,
                    a: `No. ${gameConfig.domain} is an unofficial fan site — the official site is pbz.s-game.com. ${gameConfig.disclaimer.trademarkOwners}`,
                  },
                ]
          }
        />
      </PageFrame>
    </PageRoot>
  );
}
