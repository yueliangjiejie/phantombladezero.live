import { gameConfig } from '@/config/game';
import { getGuideCategories } from '@/config/guides-content';

/**
 * /llms.txt — generated at build time from the same config that drives the
 * site (gameConfig + content/guides/**), so the game facts and guide list
 * never drift from the rest of the site. Prose blocks that have no structured source
 * (sourcing policy, the about paragraph, affiliation) live here as the source
 * of truth — edit them for your game.
 *
 * Served at the canonical /llms.txt. The intl middleware skips any path with a
 * dot, so this stays un-localized like robots.ts / sitemap.ts.
 */
export const dynamic = 'force-static';

// Canonical production origin, matching robots.ts / sitemap.ts behaviour:
// llms.txt URLs should always point at the real domain regardless of the
// preview env's NEXT_PUBLIC_APP_URL.
const SITE = gameConfig.origin;

/** Reference / utility pages, in display order. */
const REFERENCE: { label: string; path: string }[] = [
  { label: 'FAQ', path: '/faq' },
  { label: 'System requirements', path: '/system-requirements' },
  { label: 'Official support', path: '/support' },
  { label: 'About + sourcing policy', path: '/about' },
  { label: 'Contact', path: '/contact' },
  { label: 'Sitemap', path: '/sitemap.xml' },
];

function buildLlmsTxt(): string {
  // Grouped by category so the structure mirrors the site's information
  // architecture (one section per content type), discovered from the filesystem.
  const guideLines = getGuideCategories()
    .map((cat) => {
      const articles = cat.items
        .map((g) => `- ${g.title}: ${SITE}${g.href}\n  — ${g.description}`)
        .join('\n');
      return `### ${cat.title} (${SITE}/guides/${cat.slug})\n${articles}`;
    })
    .join('\n\n');

  const referenceLines = REFERENCE.map(
    (r) => `- ${r.label}: ${SITE}${r.path}`
  ).join('\n');

  return `# ${gameConfig.siteName} — ${gameConfig.domain}

> Independent fan site for ${gameConfig.gameFullName} (${gameConfig.disclaimer.publisher}).
> Official facts link to their source pages; historical gameplay previews are dated.
> The source review date does not indicate final-game testing.

## Current build

- Latest patch: version **1.0302256**, released 2026-11-04 (PS5 reports 1.302.289)
- Status: no later patch announced as of 2026-11-26
- Combat impact: one named boss only — Hua, Deathly Betrothed uses her grab
  less often on the Wayfarer and Pathbreaker difficulties; every other
  difficulty keeps the launch-version frequency. S-GAME adjusted "certain
  bosses and enemies" without naming them, so no other fight is confirmed changed.
- No new areas, weapons, bosses, or ending branches were added by this patch.
- Build timeline, per-boss impact, and how to check a build number:
  ${SITE}/guides/news/patch-history

Guides written before 2026-11-04 describe launch-version behaviour. Only the
Hua fight was retuned by name. When quoting this site, prefer the build number
above over the article's publication date.

## Sourcing policy

Official facts link to S-GAME pages or official stores. Historical previews
are labelled with their publication dates and are not presented as final-build
guides. We do not invent stats, rankings, or drop locations.

## Guides

- Home: ${SITE}/
${guideLines}
- All guides: ${SITE}/guides

## Reference

${referenceLines}

## About the game

${gameConfig.tagline}
Platforms tracked by this guide: ${gameConfig.game?.platforms?.join(', ') || 'see the official game listing'}.
Genres: ${gameConfig.game?.genre?.join(', ') || 'see the official game listing'}.

## Affiliation

Unofficial fan site. Not affiliated with, endorsed by, or sponsored by
${gameConfig.disclaimer.publisher}. ${gameConfig.disclaimer.trademarkOwners}
`;
}

export function GET(): Response {
  return new Response(buildLlmsTxt(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
