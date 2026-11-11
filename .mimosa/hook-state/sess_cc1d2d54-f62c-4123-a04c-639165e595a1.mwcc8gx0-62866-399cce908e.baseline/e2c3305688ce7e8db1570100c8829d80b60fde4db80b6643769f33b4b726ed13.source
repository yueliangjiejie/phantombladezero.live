import type { Metadata } from 'next';
import { fontVars } from '@/components/site/active-fonts';
import { ArticleContainer, SiteShell } from '@/components/site/SiteShell';
import {
  ArticleHeader,
  Breadcrumb,
  BreadcrumbJsonLd,
} from '@/components/site/ui';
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
}): Promise<Metadata> {
  const { locale } = await params;
  const zh = locale === 'zh';
  const title = zh
    ? `服务条款 | 影之刃零资料站`
    : `Terms of Service | ${gameConfig.siteName}`;
  const description = zh
    ? `${gameConfig.domain} 网站使用条款。`
    : `Terms of service for ${gameConfig.domain}.`;
  const canonical =
    locale === 'en'
      ? `${gameConfig.origin}/terms-of-service`
      : `${gameConfig.origin}/${locale}/terms-of-service`;
  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: false, follow: true },
  };
}

export default async function TermsOfServicePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const zh = locale === 'zh';
  const gameName = zh ? '影之刃零' : gameConfig.gameFullName;
  const breadcrumbs = [
    { label: zh ? '首页' : 'Home', href: '/' },
    { label: zh ? '服务条款' : 'Terms of Service', href: '/terms-of-service' },
  ];
  const sections = zh
    ? [
        {
          title: '关于本站',
          paragraphs: [
            `${gameConfig.domain} 是《${gameName}》非官方玩家资料站，与 ${gameConfig.disclaimer.publisher} 无隶属关系。访问或使用本站即表示你同意以下条款。`,
          ],
        },
        {
          title: '内容使用',
          paragraphs: ['本站资料仅供一般信息参考与交流。'],
          lists: [
            [
              '可以阅读、分享并链接到本站页面。',
              '引用少量内容时请注明来源并链接回本站。',
            ],
            [
              '未经书面许可，请勿转载整篇文章或大段内容。',
              '请勿以影响网站正常运行的方式自动抓取内容。',
            ],
          ],
        },
        {
          title: '玩家投稿',
          paragraphs: [
            '“传奇”留言和成绩由玩家提交，并非官方游戏数据。提交成绩时请上传你有权分享的游戏截图；请勿提交他人隐私、广告或侵权内容。本站可在审核时拒绝或移除投稿。',
          ],
        },
        {
          title: '游戏资料与准确性',
          paragraphs: [
            '本站内容依据所引用的官方页面和注明日期的公开演示整理。历史演示可能与正式版不同，官方信息也可能发生变化；本站不声称演示资料是正式版攻略。',
            '请将本站内容作为参考。我们不保证所有信息始终完整或最新。',
          ],
        },
        {
          title: '商标与知识产权',
          paragraphs: [
            '《影之刃零》及相关商标、标识和游戏素材的权利归属以官方页面声明为准。本站不主张拥有官方游戏内容。',
          ],
        },
        {
          title: '第三方链接',
          paragraphs: [
            '本站可能链接至 Steam、官方公告等第三方网站。第三方网站的内容和隐私做法由其各自负责。',
          ],
        },
        {
          title: '免责声明',
          paragraphs: [
            '本站按“现状”提供，不作任何形式的保证。在法律允许的范围内，我们不对因使用本站或依赖本站内容造成的损失承担责任。',
          ],
        },
        {
          title: '条款变更',
          paragraphs: [
            '本站可能根据需要更新条款。更新后继续使用本站即表示接受修订后的条款。',
          ],
        },
        {
          title: '联系本站',
          paragraphs: [
            `如需提出内容更正、删除请求或一般咨询，请发送邮件至 ${gameConfig.contactEmail}。`,
          ],
        },
      ]
    : [
        {
          title: 'About This Site',
          paragraphs: [
            `${gameConfig.domain} is an unofficial fan reference for ${gameConfig.gameFullName}. We are not affiliated with ${gameConfig.disclaimer.publisher}. By using this site, you agree to these terms.`,
          ],
        },
        {
          title: 'Use of Content',
          paragraphs: [
            'Site content is provided for general information and discussion.',
          ],
          lists: [
            [
              'You may read, share, and link to our pages.',
              'You may quote short excerpts with credit and a link back.',
            ],
            [
              'Do not republish full articles or substantial sections without written permission.',
              'Do not use automated scrapers in a way that disrupts the site.',
            ],
          ],
        },
        {
          title: 'Game Information & Accuracy',
          paragraphs: [
            'Our content is based on cited official pages and dated public previews. Historical previews may differ from the final release, and official information can change. We do not claim preview notes are final-release guides.',
            'Use this information as a reference. We do not guarantee that it is always complete or current.',
          ],
        },
        {
          title: 'Player Submissions',
          paragraphs: [
            'Legends messages and scores are submitted by players, not obtained from official game data. Upload only game screenshots you may share. Do not post personal information about others, ads, or infringing material. We may reject or remove submissions during moderation.',
          ],
        },
        {
          title: 'Trademarks and Intellectual Property',
          paragraphs: [
            'Rights to Phantom Blade Zero and related marks, logos, and game materials are as stated on the official site. We do not claim ownership of official game content.',
          ],
        },
        {
          title: 'Third-Party Links',
          paragraphs: [
            'Pages may link to third-party sites such as Steam and official announcements. Those sites are responsible for their own content and privacy practices.',
          ],
        },
        {
          title: 'Disclaimer',
          paragraphs: [
            'This site is provided “as is,” without warranties of any kind. To the extent permitted by law, we are not liable for losses arising from use of the site or reliance on its content.',
          ],
        },
        {
          title: 'Changes',
          paragraphs: [
            'We may update these terms. Continued use of the site after an update means you accept the revised terms.',
          ],
        },
        {
          title: 'Contact',
          paragraphs: [
            `For corrections, takedown requests, or general questions, email ${gameConfig.contactEmail}.`,
          ],
        },
      ];

  return (
    <div className={fontVars}>
      <BreadcrumbJsonLd
        items={breadcrumbs}
        site={gameConfig.origin}
        locale={locale}
      />
      <SiteShell locale={locale}>
        <ArticleContainer>
          <Breadcrumb items={breadcrumbs} locale={locale} />
          <ArticleHeader
            h1={zh ? '服务条款' : 'Terms of Service'}
            lastUpdated="2026-10-31"
            locale={locale}
          />
          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="site-headline-md text-site-on-surface mb-3">
                  {section.title}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="site-body-md text-site-on-surface-variant mb-3"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.lists?.map((list, index) => (
                  <ul
                    key={index}
                    className="site-body-md text-site-on-surface-variant mb-4 list-disc space-y-2 pl-6"
                  >
                    {list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ))}
              </section>
            ))}
          </div>
        </ArticleContainer>
      </SiteShell>
    </div>
  );
}
