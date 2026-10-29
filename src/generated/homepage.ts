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

export const generatedHomeBlocksI18n = {} satisfies Record<string, HomeBlock[]>;
