// Generated configuration seam. Application code imports src/config/homepage.ts.
import type { HomeBlock } from '@/config/homepage-schema';

export const generatedHomeBlocks = [
  {
    id: 'hero',
    type: 'hero',
    eyebrow: 'Independent fan reference · Official sources cited',
    title: 'Phantom Blade Zero',
    description:
      'Explore official game information, launch guidance, combat systems, boss strategies, and PC requirements through a source-linked fan reference.',
    ctas: [
      {
        label: 'Watch the official trailer',
        href: 'https://www.youtube.com/watch?v=pueXBkFMK7Q',
      },
      {
        label: 'View on Steam',
        href: 'https://store.steampowered.com/app/4115450/Phantom_Blade_Zero/',
      },
    ],
  },
  {
    id: 'start',
    type: 'start-cards',
    title: 'Choose your path',
    items: [
      {
        type: 'featured',
        id: 'getting-started',
        href: '/guides/guide/getting-started',
        title: 'Getting started',
        description:
          'Buying, installing, graphics options, and the first systems to learn.',
        readingTime: 'Start here',
        image: '/media/phantom-blade-zero-world.webp',
        tag: 'FOUNDATIONS',
        tagTone: 'amber',
      },
      {
        type: 'featured',
        id: 'combat-mechanics',
        href: '/guides/combat/first-week-combat-guide',
        title: 'Combat mechanics',
        description:
          'Red and blue prompts, Sha-Chi pressure, weapon upgrades, and safe retries.',
        readingTime: 'Learn the system',
        image: '/media/phantom-blade-zero-combat.webp',
        tag: 'COMBAT',
        tagTone: 'red',
      },
      {
        type: 'featured',
        id: 'boss-guides',
        href: '/guides/bosses',
        title: 'Boss guides',
        description:
          'Find encounter mechanics, preparation notes, and practical openings.',
        readingTime: 'Browse encounters',
        image: '/media/phantom-blade-zero-soul.webp',
        tag: 'BOSSES',
        tagTone: 'solid',
      },
      {
        type: 'featured',
        id: 'pc-requirements',
        href: '/system-requirements',
        title: 'PC requirements',
        description:
          'Official minimum and recommended specifications in one quick reference.',
        readingTime: 'Check your PC',
        image: '/media/phantom-blade-zero-key-art.jpg',
        tag: 'PC',
        tagTone: 'mute',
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
    { id: 'hero', type: 'hero', eyebrow: '独立玩家资料站 · 标注官方来源', title: '影之刃零', description: '从官方游戏资料、开局指引、战斗机制、首领攻略到 PC 配置，用一条可核实的阅读路径快速找到下一步。', ctas: [{ label: '观看官方预告片', href: 'https://www.youtube.com/watch?v=pueXBkFMK7Q' }, { label: '前往 Steam 商店', href: 'https://store.steampowered.com/app/4115450/Phantom_Blade_Zero/' }] },
    { id: 'start', type: 'start-cards', title: '探索路径', items: [
      { type: 'featured', id: 'getting-started', href: '/guides/guide/getting-started', title: '新手入门', description: '购买、安装、画面选项，以及开局最先要熟悉的系统。', readingTime: '从这里开始', image: '/media/phantom-blade-zero-world.webp', tag: '基础', tagTone: 'amber' },
      { type: 'featured', id: 'combat-mechanics', href: '/guides/combat/first-week-combat-guide', title: '战斗机制', description: '红蓝招式、噬气压制、武器强化与安全重试。', readingTime: '掌握系统', image: '/media/phantom-blade-zero-combat.webp', tag: '战斗', tagTone: 'red' },
      { type: 'featured', id: 'boss-guides', href: '/guides/bosses', title: '首领攻略', description: '查看首领机制、战前准备与可把握的输出窗口。', readingTime: '浏览首领', image: '/media/phantom-blade-zero-soul.webp', tag: '首领', tagTone: 'solid' },
      { type: 'featured', id: 'pc-requirements', href: '/system-requirements', title: 'PC 配置', description: '在一页内核对官方最低配置与推荐配置。', readingTime: '检查电脑', image: '/media/phantom-blade-zero-key-art.jpg', tag: 'PC', tagTone: 'mute' },
    ] },
    { id: 'latest-guides', type: 'latest-guides', title: '近期资料', sub: '文章注明其所引用的官方信息发布日期。' },
    { id: 'categories', type: 'category-grid', title: '浏览资料', sub: '查看游戏信息及注明日期的公开演示资料。' },
    { id: 'faq', type: 'faq', title: '常见问题', sub: '可核实的答案附有官方信息来源。', items: [
      { q: '《影之刃零》何时发售，登陆哪些平台？', a: '官方网站列出的发售日期为 2026 年 10 月 29 日，平台为 PlayStation 5，以及 Steam 和 Epic Games Store。' },
      { q: '战斗文章是正式版实测吗？', a: '不是。2024、2025 年公开演示文章会标明历史演示及发布日期，不会声称描述正式版内容。' },
      { q: '在哪里查看 PC 配置需求？', a: '请查看本站整理的官方 PC 配置页面，其中保留公告日期和官方来源链接。' },
    ] },
  ],
} satisfies Record<string, HomeBlock[]>;
