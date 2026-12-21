/**
 * Post-deploy smoke probe for pbz-wiki on Cloudflare Workers.
 *
 * Why this exists (see docs/PITFALLS.md → "GHA deploy is green but the site
 * is broken"): a wrangler deploy can exit 0 while the published build is
 * missing its prerendered page caches. The site then 404/500s every content
 * route and nobody notices until a crawler or a reader reports it.
 *
 * This probe runs AFTER every CI deploy and fails the job if the deployed
 * site does not look healthy. It retries for a bounded window because
 * version traffic-switching and edge caches can lag a few seconds.
 *
 * Exit 0 = all checks passed. Exit 1 = something is wrong (read the FAIL
 * lines). Override the base URL with SMOKE_BASE_URL or NEXT_PUBLIC_APP_URL.
 */
import { setTimeout as delay } from 'node:timers/promises';

const BASE = (
  process.env.SMOKE_BASE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'https://phantombladezero.live'
).replace(/\/$/, '');

const MAX_ROUNDS = 24; // ~2 minutes of tolerance for deploy propagation
const ROUND_WAIT_MS = 5000;

/** Every entry: { name, check(body, status, headers) } — true = healthy. */
const CHECKS = [
  {
    name: 'ads.txt matches AdSense publisher',
    path: '/ads.txt',
    async check(body, status) {
      return (
        status === 200 &&
        body.includes(
          'google.com, pub-9996546501696954, DIRECT, f08c47fec0942fa0'
        )
      );
    },
  },
  ...['', '/zh'].flatMap((prefix) => [
    {
      name: prefix + ' PC checker',
      path: prefix + '/system-requirements',
      async check(body, status) {
        return status === 200 && body.includes('id="pc-check"');
      },
    },
    {
      name: prefix + ' store comparison',
      path: prefix + '/guides/guide/game-overview',
      async check(body, status) {
        return (
          status === 200 &&
          body.includes('id="buy"') &&
          body.includes('fanatical.com/en/game/phantom-blade-zero')
        );
      },
    },
  ]),
  {
    name: 'sitemap.xml serves URLs (was 500 when static cache went missing)',
    path: '/sitemap.xml',
    async check(body, status) {
      return status === 200 && (body.match(/<loc>/g) || []).length >= 100;
    },
  },
  {
    name: '/guides lists real content count (never trust a 0)',
    path: '/guides',
    async check(body, status) {
      if (status !== 200) return false;
      const m = body.match(/(\d+)\s+guides\s+across/);
      return (m ? Number(m[1]) : 0) > 0;
    },
  },
  {
    name: 'guide detail page renders (getting-started)',
    path: '/zh/guides/guide/getting-started',
    async check(body, status) {
      return status === 200 && body.includes('<h1');
    },
  },
  {
    name: 'guide detail page renders with store link and AdSense (en boss page)',
    path: '/guides/bosses/gold-masked-one',
    async check(body, status) {
      return (
        status === 200 &&
        body.includes('<h1') &&
        body.includes('ca-pub-9996546501696954') &&
        body.includes('game-overview#buy') &&
        body.includes('data-article-banner="32124212"')
      );
    },
  },
  {
    name: 'localized news page renders (pt patch notes)',
    path: '/pt/guides/news/patch-1-0302256',
    async check(body, status) {
      return status === 200 && body.includes('<h1');
    },
  },
  {
    name: 'homepage loads with AdSense and buying guide',
    path: '/',
    async check(body, status) {
      return (
        status === 200 &&
        body.includes('ca-pub-9996546501696954') &&
        body.includes('game-overview#buy') &&
        !body.includes('data-article-banner') &&
        !body.includes('bauval.org/22/')
      );
    },
  },
  {
    name: 'homepage includes the Clarity tag (project zl4gjvpclc)',
    path: '/',
    async check(body, status) {
      return (
        status === 200 &&
        body.includes('https://www.clarity.ms/tag/') &&
        body.includes('zl4gjvpclc')
      );
    },
  },
  {
    name: 'localized news page includes the Clarity tag',
    path: '/pt/guides/news/patch-1-0302256',
    async check(body, status) {
      return (
        status === 200 &&
        body.includes('https://www.clarity.ms/tag/') &&
        body.includes('zl4gjvpclc')
      );
    },
  },
  {
    name: 'contact page sends robots noindex (incident 2026-11-20)',
    path: '/contact',
    async check(body, status) {
      return status === 200 && /name="robots"[^>]*noindex/i.test(body);
    },
  },
];

async function tryOnce(check) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(BASE + check.path, {
      signal: controller.signal,
      redirect: 'manual',
    });
    const body = await res.text();
    return await check.check(body, res.status);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  console.log(`[smoke] probing ${BASE} (${CHECKS.length} checks)`);
  const finalResults = new Map();

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const failures = [];
    for (const check of CHECKS) {
      if (finalResults.has(check.name) && finalResults.get(check.name)) {
        continue; // already proven healthy, keep it green
      }
      const ok = await tryOnce(check);
      finalResults.set(check.name, ok);
      if (!ok) failures.push(check);
    }
    if (failures.length === 0) {
      console.log(
        `[smoke] PASS — all ${CHECKS.length} checks green (round ${round})`
      );
      return;
    }
    if (round < MAX_ROUNDS) {
      console.log(
        `[smoke] round ${round}/${MAX_ROUNDS}: ${failures.length} check(s) still red, retrying in ${ROUND_WAIT_MS / 1000}s…`
      );
      failures.forEach((c) => console.log(`  - ${c.name} (${c.path})`));
      await delay(ROUND_WAIT_MS);
    }
  }

  console.error('[smoke] FAIL — the deployed site is NOT healthy:');
  for (const [name, ok] of finalResults) {
    if (!ok) console.error(`  ✗ ${name}`);
  }
  console.error(
    '\n[smoke] CI fails on purpose. Do not merge hotfixes blind — roll back:\n' +
      '  npx wrangler versions list\n' +
      '  npx wrangler versions deploy <previous-version-id> --percentage 100'
  );
  process.exit(1);
}

await main();
