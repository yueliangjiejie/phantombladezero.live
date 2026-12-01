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
    ? `隐私政策 | 影之刃零资料站`
    : `Privacy Policy | ${gameConfig.siteName}`;
  const description = zh
    ? `${gameConfig.domain} 网站隐私政策。`
    : `Privacy policy for ${gameConfig.domain}.`;
  const canonical =
    locale === 'en'
      ? `${gameConfig.origin}/privacy-policy`
      : `${gameConfig.origin}/${locale}/privacy-policy`;
  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: false, follow: true },
  };
}

export default async function PrivacyPolicyPage({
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
    { label: zh ? '隐私政策' : 'Privacy Policy', href: '/privacy-policy' },
  ];
  const sections = zh
    ? [
        {
          title: '关于本站',
          paragraphs: [
            `${gameConfig.domain} 是《${gameName}》非官方玩家资料站，与 ${gameConfig.disclaimer.publisher} 无隶属关系。阅读本站内容无需注册账号。`,
          ],
        },
        {
          title: '信息收集',
          paragraphs: [
            '访问本站时，托管服务商 Cloudflare 可能为安全和防滥用目的处理常规请求日志，例如 IP 地址、浏览器标识和请求时间。',
            '本站配置了 Plausible 统计，用于查看汇总访问数据。只有在相应站点设置启用时，Google Analytics 或 Microsoft Clarity 才会加载。此外，本站运行自有、无 Cookie 的流量采集器（MoonAI），仅记录汇总的页面路径、来源域名、设备类型与停留时长；它在会话存储中保存一个随机会话标识（非 Cookie），不收集个人信息。页面也会加载 Adsterra 展示广告；广告请求可能向 Adsterra 及其合作方提供浏览器、设备、页面和广告互动等信息，并可能使用 Cookie、像素或类似技术投放、个性化或衡量广告。详情见 Adsterra 的隐私政策与 Cookie 政策。',
            '如果你向“传奇”提交留言或成绩，本站会保存昵称、留言、自报成绩及可选截图；成绩投稿必须附截图。为防刷榜，本站保存经密钥散列的 IP 标识和提交时间，不公开原始 IP。审核通过的投稿会公开展示；如需删除，请联系本站。',
          ],
        },
        {
          title: '浏览器存储与访问统计',
          paragraphs: [
            'Plausible 采用不依赖浏览器本地存储的方式统计汇总流量。若启用 Google Analytics 或 Microsoft Clarity，这些服务可能使用浏览器存储技术。Adsterra 广告可能使用 Cookie、像素或类似技术。你可以在浏览器中管理或限制浏览器存储；相关功能可能因此受限。',
          ],
        },
        {
          title: '第三方服务',
          paragraphs: [
            '本站使用 Cloudflare 提供网站托管、安全与缓存服务，使用 Plausible 进行汇总访问统计，并通过 Adsterra 展示广告。Google Analytics 和 Microsoft Clarity 仅在对应站点设置启用时使用。各服务按其自身政策处理数据：Adsterra 的隐私政策和 Cookie 政策。',
          ],
        },
        {
          title: '儿童隐私',
          paragraphs: [
            '本站并非面向 13 岁以下儿童的网站。若发现儿童信息被不当提交，请通过联系邮箱告知我们。',
          ],
        },
        {
          title: '政策变更',
          paragraphs: [
            '如本站服务或统计配置发生变化，我们可能更新本政策，并修改页面顶部的更新日期。',
          ],
        },
        {
          title: '联系',
          paragraphs: [`如有隐私相关问题，请联系 ${gameConfig.contactEmail}。`],
        },
      ]
    : [
        {
          title: 'About This Site',
          paragraphs: [
            `${gameConfig.domain} is an unofficial fan reference for ${gameConfig.gameFullName}. You do not need an account to read the site.`,
          ],
        },
        {
          title: 'Information Collected',
          paragraphs: [
            'Cloudflare, our hosting provider, may process standard request logs such as IP address, browser identifier, and request time for security and abuse prevention.',
            'Plausible is configured for aggregated visit statistics. Google Analytics or Microsoft Clarity load only if their corresponding site settings are enabled. We also run a first-party, cookieless traffic collector (MoonAI) that records only aggregated page path, referrer domain, device type, and engagement time; it stores a random session identifier in sessionStorage (not a cookie) and collects no personal information. Display ads are served by Adsterra. Ad requests may provide Adsterra and its partners with browser, device, page, and ad-interaction information; they may use cookies, pixels, or similar technologies to deliver, personalize, or measure ads. See Adsterra’s Privacy Policy and Cookie Policy for details.',
            'If you submit to Legends, we store your name, message, self-reported score, and optional screenshot; a score requires a screenshot. For abuse prevention we store a keyed hash of your IP address and submission time, not the public IP itself. Approved posts are displayed publicly. Contact us to request removal.',
          ],
        },
        {
          title: 'Cookies and Analytics',
          paragraphs: [
            'Plausible is configured for cookieless aggregate traffic measurement. Google Analytics or Microsoft Clarity may use cookies if enabled. Adsterra ads may use cookies, pixels, or similar technologies. You can manage or block cookies in your browser; related features may then be limited.',
          ],
        },
        {
          title: 'Third-Party Services',
          paragraphs: [
            'Cloudflare provides hosting, security, and caching. Plausible provides aggregate traffic measurement, and Adsterra serves display ads. Google Analytics and Microsoft Clarity are used only when enabled in the corresponding site settings. Each service handles data under its own policies: Adsterra Privacy Policy and Cookie Policy.',
          ],
        },
        {
          title: 'Children',
          paragraphs: [
            'This site is not directed to children under 13. If you believe a child has submitted personal information, contact us at the address below.',
          ],
        },
        {
          title: 'Changes to This Policy',
          paragraphs: [
            'We may update this policy if the site or its analytics settings change. The update date at the top of this page will be revised.',
          ],
        },
        {
          title: 'Contact',
          paragraphs: [
            `For privacy questions, contact ${gameConfig.contactEmail}.`,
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
            h1={zh ? '隐私政策' : 'Privacy Policy'}
            lastUpdated="2026-12-02"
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
                {section.title ===
                  (zh ? '第三方服务' : 'Third-Party Services') && (
                  <p className="site-body-md text-site-on-surface-variant mb-3">
                    <a
                      className="text-site-primary underline underline-offset-4"
                      href="https://adsterra.com/privacy-policy-managed"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Adsterra Privacy Policy
                    </a>
                    {' · '}
                    <a
                      className="text-site-primary underline underline-offset-4"
                      href="https://adsterra.com/cookies/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Adsterra Cookie Policy
                    </a>
                  </p>
                )}
              </section>
            ))}
          </div>
        </ArticleContainer>
      </SiteShell>
    </div>
  );
}
