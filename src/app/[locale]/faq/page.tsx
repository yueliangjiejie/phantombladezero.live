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
                    a: '目前本站发布的是带官方来源的游戏信息和历史公开演示整理，不代表我们已实测正式版攻略。历史演示会明确标注日期。',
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
                    q: '正确写法是「影之刃零」还是「Phantoblade」？',
                    a: '官方英文名是 Phantom Blade Zero，三个词分开写：Phantom / Blade / Zero。「Phantoblade」是常见的漏字写法——Phantom 中间的 m 掉了，也是本站域名 phantombladezero.live 手打时容易出现的形态。如果你是搜这个词进来的，方向没错：本站的攻略、BOSS 拆解和官方来源核对，全部是关于《影之刃零》。',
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
                    a: 'This site currently publishes official-source game information and summaries of historical public previews; it does not claim to have tested final-release guides. Preview articles are dated.',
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
                    q: 'Is it "Phantom Blade Zero" or "Phantoblade"?',
                    a: `The official name is Phantom Blade Zero, three separate words: Phantom / Blade / Zero. "Phantoblade" is a common misspelling that drops the m in Phantom — it is also what this site's domain looks like if you type it quickly. If you searched that spelling and landed here, you are in the right place: every guide, boss breakdown, and source note on this site is about Phantom Blade Zero.`,
                  },
                ]
          }
        />
      </PageFrame>
    </PageRoot>
  );
}
