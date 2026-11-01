import Link from 'next/link';
import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { FaqAccordion, SectionTitle } from '@/components/site/ui';
import { setRequestLocale } from 'next-intl/server';

import { gameConfig } from '@/config/game';
import { locales } from '@/config/locale';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const DESCRIPTION = `Frequently asked questions about ${gameConfig.gameFullName}, its published specifications, and the sources used by this fan reference.`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildPageMetadata({
    titleTopic: locale === 'zh' ? '常见问题' : 'FAQ',
    description:
      locale === 'zh'
        ? '影之刃零发售日期、游戏平台、版本内容与本站资料来源常见问题。'
        : DESCRIPTION,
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
  const zh = locale === 'zh';

  return (
    <PageRoot>
      <PageFrame
        locale={locale}
        activeHref="/faq"
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          { label: zh ? '常见问题' : 'FAQ', href: '/faq' },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={zh ? '常见问题' : 'FAQ'}
          title={zh ? '影之刃零常见问题' : `${gameConfig.gameFullName} FAQ`}
        />
        <FaqAccordion
          items={
            zh
              ? [
                  {
                    q: '《影之刃零》已经发售了吗？',
                    a: '已发售。S-GAME 官方网站列出的发售日期为 2026 年 10 月 29 日。',
                  },
                  {
                    q: '游戏有哪些平台？',
                    a: '官方页面列出 PlayStation 5、Steam 和 Epic Games Store。具体地区可购买情况及价格请查看对应商店。',
                  },
                  {
                    q: '基础版和豪华版有什么区别？',
                    a: '官方版本说明：两版均含完整游戏；豪华版另含两套服装、数字美术设定集和数字原声带。预购赠品也可通过游戏进程获得。详情见游戏介绍页面的官方链接。',
                  },
                  {
                    q: '本站攻略是正式版实测吗？',
                    a: '本站会区分官方公告、标注年份的历史演示，以及依据署名媒体首发攻略整理的正式版内容。首领打法并非本站独立实测，文中会注明来源与核对日期。',
                  },
                  {
                    q: '如何联系游戏客服？',
                    a: '账号、购买和运行问题请通过 S-GAME 官方客服表单提交，见“官方客服”页面。',
                  },
                  {
                    q: `本站与 ${gameConfig.disclaimer.publisher} 有关联吗？`,
                    a: `没有。本站是非官方资料站，未获 S-GAME 背书或赞助。官方信息请查看 pbz.s-game.com。`,
                  },
                  {
                    q: '这里有 100% 全流程攻略吗？',
                    a: '目前没有经过核实的 100% 流程攻略。完整指南是已发布资料的导航页，可从那里进入新手、战斗、首领与官方公告；本站不会把未验证的收集或结局条件写成攻略。',
                  },
                ]
              : [
                  {
                    q: `Is ${gameConfig.gameFullName} out?`,
                    a: 'Yes. The official S-GAME site lists October 29, 2026 as the release date.',
                  },
                  {
                    q: 'Which platforms are listed?',
                    a: 'The official site lists PlayStation 5, Steam, and the Epic Games Store. Check each store for regional availability and pricing.',
                  },
                  {
                    q: 'What is included in the Basic and Deluxe editions?',
                    a: 'The official edition overview says both include the full game. Deluxe adds two outfits, a digital artbook, and a digital soundtrack. The preorder bonuses can also be obtained through game progression. See the linked official details in the game overview.',
                  },
                  {
                    q: 'Are these guides tested in the final game?',
                    a: 'We distinguish official notices, dated historical previews, and launch-version boss advice attributed to named publications. The boss strategies are not independently tested by this site; each article names its source and review date.',
                  },
                  {
                    q: 'How do I contact game support?',
                    a: 'For account, purchase, and technical issues, submit a request using the S-GAME official support form linked from the Support page.',
                  },
                  {
                    q: `Is this site affiliated with ${gameConfig.disclaimer.publisher}?`,
                    a: `No. This is an unofficial reference site and is not endorsed or sponsored by S-GAME. See pbz.s-game.com for official information.`,
                  },
                  {
                    q: 'Is there a 100% walkthrough here?',
                    a: 'Not yet. The complete-guide page is a reading map for published, sourced information, including beginner, combat, boss, and official-news pages. We do not present unverified collectibles or ending conditions as a full walkthrough.',
                  },
                ]
          }
        />
        <nav
          aria-label={zh ? '下一步阅读' : 'Next reading'}
          className="site-body-md text-site-on-surface-variant mt-8 flex flex-wrap gap-x-6 gap-y-2"
        >
          <Link
            href={
              zh
                ? '/zh/guides/guide/complete-guide'
                : '/guides/guide/complete-guide'
            }
            className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {zh ? '浏览完整指南目录' : 'Browse the complete guide map'}
          </Link>
          <Link
            href={zh ? '/zh/support' : '/support'}
            className="text-site-primary inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {zh ? '联系官方客服' : 'Find official support'}
          </Link>
        </nav>
      </PageFrame>
    </PageRoot>
  );
}
