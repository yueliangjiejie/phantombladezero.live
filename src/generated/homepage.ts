// Generated configuration seam. Application code imports src/config/homepage.ts.
import type { HomeBlock } from '@/config/homepage-schema';

export const generatedHomeBlocks = [
  {
    id: 'hero',
    type: 'hero',
    eyebrow: 'Unofficial Fan Guide & Reference',
    title: 'Phantom Blade Zero',
    description:
      'Boss strategies, the full walkthrough, weapon builds, and launch-day answers for S-GAME\'s dark wuxia action RPG — version-stamped against the live build.',
    ctas: [
      { label: 'Browse the guides', href: '/guides' },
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
        id: 'example-boss',
        href: '/guides/bosses/example-boss',
        title: 'Getting started in Phantom Blade Zero',
        description:
          'Combat basics, the 66-day structure, and what to do first — the pillar guide for new assassins.',
        readingTime: '5 min',
        tag: 'PILLAR',
        tagTone: 'amber',
      },
    ],
  },
  {
    id: 'database-stats',
    type: 'database-stats',
    title: 'Database at a glance',
    sub: 'A live summary calculated from the structured records published on this site.',
  },
  {
    id: 'entity-index',
    type: 'entity-index',
    title: 'Browse the database',
    sub: 'Weapons, items, and bosses with comparable attributes and guide references.',
    previewLimit: 3,
  },
  {
    id: 'latest-guides',
    type: 'latest-guides',
    title: 'Latest updates',
    sub: 'The most recently updated guides — every page version-stamped.',
  },
  {
    id: 'categories',
    type: 'category-grid',
    title: 'Explore the wiki',
    sub: 'Every guide, organized by type.',
  },
  {
    id: 'faq',
    type: 'faq',
    title: 'Frequently asked',
    sub: 'A few common questions. Full list on the FAQ page.',
    items: [
      {
        q: 'What is Phantom Blade Zero?',
        a: 'A dark wuxia action RPG by S-GAME, launched October 29, 2026 on PS5 and PC (Steam/Epic). You play a legendary assassin with 66 days to uncover who ordered the massacre of his order.',
      },
      {
        q: 'Where do your facts come from?',
        a: 'Everything is sourced from in-game screens and official announcements, cross-checked as we verify each patch.',
      },
      {
        q: 'How often is the site updated?',
        a: 'During the launch window we update every few days — boss pages and build notes land as we verify them against the live build.',
      },
    ],
  },
] satisfies readonly HomeBlock[];

export const generatedHomeBlocksI18n = {
  zh: [
    { id: 'hero', type: 'hero', eyebrow: '非官方玩家攻略与资料站', title: 'Phantom Blade Zero｜影之刃零', description: '汇集流程指引、Boss 战术、武器配装与版本资料，持续依据正式版游戏内容核对更新。', ctas: [{ label: '浏览攻略', href: '/guides' }, { label: '关于本站', href: '/about' }] },
    { id: 'start', type: 'start-cards', title: '从这里开始', items: [{ type: 'featured', id: 'example-boss', href: '/guides/bosses/example-boss', title: '影之刃零新手入门', description: '战斗基础、66 天限时结构与初期行动建议，帮助新手快速了解游戏。', readingTime: '5 分钟', tag: '入门指南', tagTone: 'amber' }] },
    { id: 'database-stats', type: 'database-stats', title: '资料库概览', sub: '根据本站已发布的结构化资料实时汇总。' },
    { id: 'entity-index', type: 'entity-index', title: '浏览资料库', sub: '查看武器、道具与 Boss 的资料及相关攻略。', previewLimit: 3 },
    { id: 'latest-guides', type: 'latest-guides', title: '近期更新', sub: '查看最近更新的攻略；页面会标注核对版本。' },
    { id: 'categories', type: 'category-grid', title: '探索 Wiki', sub: '按主题浏览全部攻略。' },
    { id: 'faq', type: 'faq', title: '常见问题', sub: '先看几个常见问题，更多内容请前往 FAQ 页面。', items: [
      { q: 'Phantom Blade Zero 是什么游戏？', a: '《影之刃零》是 S-GAME 开发的武侠动作角色扮演游戏，于 2026 年 10 月 29 日登陆 PS5 和 PC。玩家将扮演一名传奇刺客，在 66 天内查明门派惨案的幕后真相。' },
      { q: '本站资料来自哪里？', a: '攻略资料以游戏内画面和官方公告为依据，并会在核实后标注版本信息。' },
      { q: '本站多久更新一次？', a: '发售初期会持续核对游戏内容并更新攻略；Boss 页面与配装建议将在确认后发布。' },
    ] },
  ],
} satisfies Record<string, HomeBlock[]>;
