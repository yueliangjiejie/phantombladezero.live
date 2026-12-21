import { PCCheck } from '@/components/site/Buying';
import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { DataTable, SectionTitle } from '@/components/site/ui';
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
  const isChinese = locale === 'zh';
  return buildPageMetadata({
    titleTopic: isChinese ? 'PC 配置需求' : 'PC system requirements',
    description: isChinese
      ? '《影之刃零》官方最低、推荐、光线追踪及路径追踪 PC 配置需求。'
      : 'Official minimum, recommended, ray tracing, and path tracing PC requirements for Phantom Blade Zero.',
    path: '/system-requirements',
    locale,
  });
}

export default async function SystemRequirementsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const zh = locale === 'zh';

  const rows = zh
    ? [
        {
          spec: '操作系统',
          min: 'Windows 10/11 64 位',
          rec: 'Windows 10/11 64 位',
          rt: 'Windows 10/11 64 位',
          pt: 'Windows 10/11 64 位',
        },
        {
          spec: '处理器',
          min: 'Intel Core i7-8700K / AMD Ryzen 5 3600',
          rec: 'Intel Core i5-10600K / AMD Ryzen 5 5600X',
          rt: '公告未单列',
          pt: '公告未单列',
        },
        {
          spec: '显卡',
          min: 'NVIDIA GeForce GTX 1660 6GB / AMD Radeon RX 5500 XT 8GB',
          rec: 'NVIDIA GeForce RTX 3060 Ti 8GB / AMD Radeon RX 6700 XT 12GB',
          rt: 'NVIDIA GeForce RTX 5060 8GB',
          pt: 'NVIDIA GeForce RTX 5080 16GB',
        },
        {
          spec: 'DirectX',
          min: 'DirectX 12',
          rec: 'DirectX 12',
          rt: 'DirectX 12',
          pt: 'DirectX 12',
        },
        {
          spec: '内存',
          min: '16 GB',
          rec: '16 GB',
          rt: '公告未单列',
          pt: '公告未单列',
        },
        {
          spec: '存储',
          min: '固态硬盘（SSD）',
          rec: '固态硬盘（SSD）',
          rt: '公告未单列',
          pt: '公告未单列',
        },
        {
          spec: '官方目标',
          min: '1080p / 30 FPS（使用超分辨率）',
          rec: '1440p / 60 FPS（使用超分辨率）',
          rt: '1080p / 60 FPS（使用超分辨率）',
          pt: '2160p / 60 FPS（使用超分辨率）',
        },
      ]
    : [
        {
          spec: 'Operating system',
          min: 'Windows 10/11 64-bit',
          rec: 'Windows 10/11 64-bit',
          rt: 'Windows 10/11 64-bit',
          pt: 'Windows 10/11 64-bit',
        },
        {
          spec: 'CPU',
          min: 'Intel Core i7-8700K / AMD Ryzen 5 3600',
          rec: 'Intel Core i5-10600K / AMD Ryzen 5 5600X',
          rt: 'Not separately listed',
          pt: 'Not separately listed',
        },
        {
          spec: 'GPU',
          min: 'NVIDIA GeForce GTX 1660 6GB / AMD Radeon RX 5500 XT 8GB',
          rec: 'NVIDIA GeForce RTX 3060 Ti 8GB / AMD Radeon RX 6700 XT 12GB',
          rt: 'NVIDIA GeForce RTX 5060 8GB',
          pt: 'NVIDIA GeForce RTX 5080 16GB',
        },
        {
          spec: 'DirectX',
          min: 'DirectX 12',
          rec: 'DirectX 12',
          rt: 'DirectX 12',
          pt: 'DirectX 12',
        },
        {
          spec: 'Memory',
          min: '16 GB',
          rec: '16 GB',
          rt: 'Not separately listed',
          pt: 'Not separately listed',
        },
        {
          spec: 'Storage',
          min: 'Solid-state drive (SSD)',
          rec: 'Solid-state drive (SSD)',
          rt: 'Not separately listed',
          pt: 'Not separately listed',
        },
        {
          spec: 'Official target',
          min: '1080p / 30 FPS (with upscaling)',
          rec: '1440p / 60 FPS (with upscaling)',
          rt: '1080p / 60 FPS (with upscaling)',
          pt: '2160p / 60 FPS (with upscaling)',
        },
      ];

  return (
    <PageRoot>
      <PageFrame
        locale={locale}
        activeHref="/system-requirements"
        breadcrumbs={[
          { label: zh ? '首页' : 'Home', href: '/' },
          {
            label: zh ? 'PC 配置需求' : 'PC requirements',
            href: '/system-requirements',
          },
        ]}
      >
        <SectionTitle
          as="h1"
          eyebrow={zh ? '官方配置' : 'Official specifications'}
          title={
            zh
              ? '影之刃零 PC 配置需求'
              : `${gameConfig.gameFullName} PC requirements`
          }
        />
        <p className="site-body-lg text-site-on-surface-variant mb-8 max-w-[70ch]">
          {zh
            ? '以下内容根据 S-GAME 于 2026 年 8 月 12 日发布的 PC 配置公告整理。路径追踪与光线追踪要求为公告单独列出的目标档位；“公告未单列”表示该公告没有为对应档位另列此项。'
            : 'Summarized from S-GAME’s PC requirements announcement published August 12, 2026. Ray tracing and path tracing are separate targets in that announcement; “Not separately listed” means no separate value was provided for that tier.'}
        </p>

        <PCCheck rows={rows} zh={zh} />
        <DataTable
          locale={locale}
          caption={zh ? '官方 PC 配置需求' : 'Official PC system requirements'}
          columns={[
            { key: 'spec', label: zh ? '项目' : 'Specification' },
            { key: 'min', label: zh ? '最低配置' : 'Minimum' },
            { key: 'rec', label: zh ? '推荐配置' : 'Recommended' },
            { key: 'rt', label: zh ? '光线追踪推荐' : 'Ray tracing' },
            { key: 'pt', label: zh ? '路径追踪推荐' : 'Path tracing' },
          ]}
          rows={rows}
        />

        <p className="site-body-md text-site-on-surface-variant mt-6">
          {zh
            ? '“最低”和“推荐”档位面向公告注明的画质与帧率目标。显卡驱动、分辨率、画质选项和超分辨率设置会影响实际表现；请在购买前查看最新商店信息。'
            : 'The minimum and recommended tiers correspond to the resolution and frame-rate targets stated in the announcement. Drivers, resolution, quality settings, and upscaling affect performance; check the current store listing before purchase.'}
        </p>
        <p className="site-body-md text-site-on-surface-variant mt-4">
          {zh ? '来源：' : 'Source: '}
          <a
            href="https://pbz.s-game.com/zh-CN/news/system-requirements/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-site-primary -my-1 inline-block py-1 underline underline-offset-4"
          >
            {zh
              ? 'S-GAME 官方 PC 配置需求公告（2026-08-12）'
              : 'S-GAME official PC requirements (August 12, 2026)'}
          </a>
        </p>
      </PageFrame>
    </PageRoot>
  );
}
