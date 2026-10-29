import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { SectionTitle } from '@/components/site/ui';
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

const DESCRIPTION = `About ${gameConfig.domain} — an independent ${gameConfig.gameFullName} guide site. Our editorial standards, sourcing policy, and what we won't publish.`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildPageMetadata({
    titleTopic: 'About',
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

  return (
    <PageRoot>
      <PageFrame
        activeHref="/about"
        breadcrumbs={[
          { label: locale === 'zh' ? '首页' : 'Home', href: '/' },
          { label: locale === 'zh' ? '关于' : 'About', href: '/about' },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={locale === 'zh' ? '关于本站' : 'About'}
          title={
            locale === 'zh'
              ? `关于 ${gameConfig.domain}`
              : `About ${gameConfig.domain}`
          }
        />

        <p className="site-body-lg text-site-on-surface-variant max-w-[70ch]">
          {locale === 'zh' ? (
            `${gameConfig.domain} 是一个独立的《影之刃零》非官方玩家站，提供攻略、版本动态与经核实的游戏资料。`
          ) : (
            <>
              {gameConfig.domain} is an independent, unofficial fan site for{' '}
              {gameConfig.gameFullName}. We write guides, track updates, and
              maintain a verified reference for the game.
            </>
          )}
        </p>

        <h2 className="site-headline-md text-site-on-surface mt-12">
          {locale === 'zh' ? '资料核实原则' : 'Our sourcing policy'}
        </h2>
        <p className="site-body-md text-site-on-surface-variant mt-3 max-w-[70ch]">
          {locale === 'zh' ? (
            <>
              我们只发布经过游戏内画面核对的数据。尚未确认的内容会标记为{' '}
              <code>[待核实]</code>，不会猜测；发现错误时会公开更正并记录变更。
            </>
          ) : (
            <>
              We never publish a champion stat, skill value, or tier rating that
              we haven&apos;t verified ourselves against the in-game screen.
              Where a value is missing, you&apos;ll see <code>[TBD]</code>{' '}
              instead of a guess. If we make a mistake we fix it visibly and
              link the diff in the patch log.
            </>
          )}
        </p>

        <h2 className="site-headline-md text-site-on-surface mt-12">
          {locale === 'zh' ? (
            '本站不会发布'
          ) : (
            <>What you won&apos;t find here</>
          )}
        </h2>
        <ul className="site-body-md text-site-on-surface-variant mt-3 list-disc space-y-2 pl-6">
          <li>
            {locale === 'zh'
              ? '编造或未经核实、却包装成权威结论的数据。'
              : 'Made-up numbers dressed up to look authoritative.'}
          </li>
          <li>
            {locale === 'zh'
              ? '把其他游戏或旧版本的数据标成当前数据。'
              : 'Stats from a different game or version re-labelled as current.'}
          </li>
          <li>
            {locale === 'zh' ? (
              '仅凭主观印象给出排名；版本更新后会先复核再发布。'
            ) : (
              <>
                Ratings based on vibes; we wait for a patch&apos;s dust to
                settle.
              </>
            )}
          </li>
        </ul>

        <h2 className="site-headline-md text-site-on-surface mt-12">
          {locale === 'zh' ? '声明' : 'Disclosure'}
        </h2>
        <p className="site-body-md text-site-on-surface-variant mt-3 max-w-[70ch]">
          {locale === 'zh' ? (
            <>
              {gameConfig.domain} 是独立的玩家站，与{' '}
              {gameConfig.disclaimer.publisher} 无隶属、背书或赞助关系。
              {gameConfig.disclaimer.trademarkOwners} 官方新闻与公告请查看
            </>
          ) : (
            <>
              {gameConfig.domain} is an independent fan-made site. We are not
              affiliated with, endorsed by, or sponsored by{' '}
              {gameConfig.disclaimer.publisher}.{' '}
              {gameConfig.disclaimer.trademarkOwners} For official news and
              announcements, see the official site at
            </>
          )}{' '}
          <a
            href="https://pbz.s-game.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-site-primary underline underline-offset-4"
          >
            pbz.s-game.com
          </a>
          .
        </p>
      </PageFrame>
    </PageRoot>
  );
}
