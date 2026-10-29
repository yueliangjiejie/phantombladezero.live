// Generated configuration seam. Application code imports src/config/homepage.ts.
import type { HomeBlock } from '@/config/homepage-schema';

export const generatedHomeBlocks = [
  {
    id: 'hero',
    type: 'hero',
    eyebrow: 'Independent fan reference · Official sources cited',
    title: 'Phantom Blade Zero',
    description:
      'A source-linked reference to the game, its editions and PC requirements, with public gameplay previews identified by their original dates.',
    ctas: [
      { label: 'Explore game information', href: '/guides/guide/game-overview' },
      { label: 'About this site', href: '/about' },
    ],
  },
  {
    id: 'start',
    type: 'start-cards',
    title: 'Start here',
    items: [
      {
        type: 'featured',
        id: 'game-overview',
        href: '/guides/guide/game-overview',
        title: 'Game overview and editions',
        description:
          'Release date, platforms, editions, and official store links in one place.',
        readingTime: '4 min',
        tag: 'OFFICIAL SOURCES',
        tagTone: 'amber',
      },
    ],
  },
  {
    id: 'latest-guides',
    type: 'latest-guides',
    title: 'Latest references',
    sub: 'Articles show when their cited official sources were published.',
  },
  {
    id: 'categories',
    type: 'category-grid',
    title: 'Explore the reference',
    sub: 'Browse game facts and dated public gameplay previews.',
  },
  {
    id: 'faq',
    type: 'faq',
    title: 'Frequently asked',
    sub: 'Answers link back to official information where available.',
    items: [
      {
        q: 'When and where did Phantom Blade Zero launch?',
        a: 'The official site lists October 29, 2026, for PlayStation 5 and PC via Steam and the Epic Games Store.',
      },
      {
        q: 'Are the combat articles based on the final game?',
        a: 'No. Articles about the 2024 and 2025 public demonstrations are labelled as historical previews and do not claim to describe the final release build.',
      },
      {
        q: 'Where can I find PC requirements?',
        a: 'See the official PC requirements article and this site’s translated summary, including the publication date and source link.',
      },
    ],
  },
] satisfies readonly HomeBlock[];

export const generatedHomeBlocksI18n = {
  zh: [
    { id: 'hero', type: 'hero', eyebrow: '独立玩家资料站 · 标注官方来源', title: 'Phantom Blade Zero｜影之刃零', description: '整理游戏版本、平台与 PC 配置等官方信息，并把公开演示资料按原始日期标注，避免与正式版内容混淆。', ctas: [{ label: '查看游戏资料', href: '/guides/guide/game-overview' }, { label: '关于本站', href: '/about' }] },
    { id: 'start', type: 'start-cards', title: '从这里开始', items: [{ type: 'featured', id: 'game-overview', href: '/guides/guide/game-overview', title: '游戏介绍与版本区别', description: '发售日期、平台、版本内容与官方商店入口。', readingTime: '约 4 分钟', tag: '官方来源', tagTone: 'amber' }] },
    { id: 'latest-guides', type: 'latest-guides', title: '近期资料', sub: '文章注明其所引用的官方信息发布日期。' },
    { id: 'categories', type: 'category-grid', title: '浏览资料', sub: '查看游戏信息及注明日期的公开演示资料。' },
    { id: 'faq', type: 'faq', title: '常见问题', sub: '可核实的答案附有官方信息来源。', items: [
      { q: '《影之刃零》何时发售，登陆哪些平台？', a: '官方网站列出的发售日期为 2026 年 10 月 29 日，平台为 PlayStation 5，以及 Steam 和 Epic Games Store。' },
      { q: '战斗文章是正式版实测吗？', a: '不是。2024、2025 年公开演示文章会标明历史演示及发布日期，不会声称描述正式版内容。' },
      { q: '在哪里查看 PC 配置需求？', a: '请查看本站整理的官方 PC 配置页面，其中保留公告日期和官方来源链接。' },
    ] },
  ],
} satisfies Record<string, HomeBlock[]>;
