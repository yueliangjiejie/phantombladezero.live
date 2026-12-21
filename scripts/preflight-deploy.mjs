#!/usr/bin/env node
/**
 * Deploy preflight guard — refuses to build/deploy from a state that would
 * silently revert work that already shipped to a canonical branch.
 *
 * Background (2026-11-07 incident): deploys were run from a branch that was
 * 30+ commits behind main plus an uncommitted working tree. Every deploy
 * overwrote production with the stale tree, silently reverting main's work
 * (support FAQ, robots blocklist, analytics, four-language pages...) for days.
 *
 * Rules:
 *   1. HEAD must contain BOTH local `main` and `origin/main` (local covers
 *      unpushed work sitting in another worktree; origin covers pushed work).
 *      Behind either → abort, list the missing commits.
 *   2. Working tree must be clean → abort with the dirty file list.
 *      Escape hatch for emergencies: DEPLOY_ALLOW_DIRTY=1 (prints a loud
 *      warning; use only until the changes can be committed).
 *
 * Wired into package.json ahead of cf:deploy / cf:upload. Exits non-zero on
 * any refusal, which stops the && chain before the build runs.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const C = {
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
};

function git(args, opts = {}) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...opts,
  }).trim();
}

function fail(lines) {
  console.error(
    [
      C.red('✗ 部署前置检查未通过'),
      '',
      ...lines,
      '',
      C.dim('修复后重跑；确认无误的紧急绕过见上面说明。'),
    ].join('\n')
  );
  process.exit(1);
}

// --- 0. must be a git repo ---
try {
  git(['rev-parse', '--is-inside-work-tree']);
} catch {
  fail(['当前目录不是 git 仓库，无法校验部署基线。']);
}

// --- 1. freshness vs main (local) and origin/main (fetched) ---
console.log(C.dim('preflight: git fetch origin main ...'));
try {
  git(['fetch', 'origin', 'main']);
} catch (e) {
  fail([
    '无法从 origin 拉取 main（网络/SSH 问题）。',
    '部署本身也需要网络，先解决连接再部署，避免在盲态下覆盖线上。',
    C.dim(String(e.stderr || e.message).split('\n')[0]),
  ]);
}

const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
const head = git(['rev-parse', 'HEAD']);

// In GitHub Actions the checkout is a detached HEAD of the pushed main tip
// (no local `main`/`origin/main` refs), so rule 1's ancestor check would
// structurally always fail there. The push event itself is the guarantee the
// rule exists for: nothing local can be behind a branch GitHub just pushed.
// The dirty-tree check below stays active everywhere.
// A stale preview can drop the bilingual tools even when the build succeeds.
function requireEntry(file, marker) {
  if (!readFileSync(file, 'utf8').includes(marker))
    fail([file + ' missing ' + marker]);
}
requireEntry('src/components/site/HomeBlocks.tsx', '/wuxia-bridge.webp');
if (!readFileSync('public/wuxia-bridge.webp').length)
  fail(['Empty homepage illustration']);
requireEntry('src/app/[locale]/system-requirements/page.tsx', '<PCCheck');
requireEntry('src/components/site/Buying.tsx', 'fanatical.com');
requireEntry('public/ads.txt', 'google.com, pub-9996546501696954, DIRECT');
requireEntry('src/app/[locale]/page.tsx', '<PlayerNav');
requireEntry('src/app/[locale]/support/page.tsx', '<SupportEvents');
requireEntry('src/components/site/PlayerTools.tsx', 'Player Action');
for (const suffix of ['', '.zh']) {
  for (const [page, marker] of [
    ['guide/game-overview', '<Buying'],
    ['guide/artbook', '<PlayerGuide kind="book"'],
    ['guide/key-art', '<PlayerGuide kind="art"'],
    ['combat/best-builds', '<PlayerGuide kind="build"'],
    ['bosses/boss-order', '<BossProgressList'],
    ['guide/trophies-and-achievements', '<TrophyChecklist'],
    ['guide/steam-awards-2026-vote', 'title:'],
  ])
    requireEntry('content/guides/' + page + suffix + '.mdx', marker);
}

const inCI = process.env.GITHUB_ACTIONS === 'true';

for (const ref of ['main', 'origin/main']) {
  if (inCI) {
    console.log(
      C.dim(
        `preflight: CI 环境（GITHUB_ACTIONS），跳过本地 ${ref} 领先/落后检查——push 事件已保证 checkout 即 main 提交点。`
      )
    );
    continue;
  }
  let contains = false;
  try {
    git(['merge-base', '--is-ancestor', ref, 'HEAD']);
    contains = true;
  } catch {
    contains = false;
  }
  if (!contains) {
    let missing = [];
    try {
      missing = git([
        'log',
        '--format=%h %ad %s',
        '--date=format:%m-%d %H:%M',
        `HEAD..${ref}`,
      ])
        .split('\n')
        .filter(Boolean);
    } catch {
      /* ref unreadable — the missing list stays empty */
    }
    fail([
      `当前 ${branch} 落后于 ${ref}（${missing.length} 个提交未包含）：`,
      '',
      ...missing.slice(0, 10).map((l) => C.yellow('  ' + l)),
      ...(missing.length > 10
        ? [C.dim(`  … 还有 ${missing.length - 10} 个`)]
        : []),
      '',
      `先把 ${ref} 合并/rebase 进当前分支再部署，否则会把这些成果从线上抹掉。`,
    ]);
  }
}

// --- 2. clean working tree ---
const dirty = git(['status', '--porcelain']).split('\n').filter(Boolean);
if (dirty.length > 0) {
  if (process.env.DEPLOY_ALLOW_DIRTY === '1') {
    console.warn(
      C.yellow(
        `⚠ DEPLOY_ALLOW_DIRTY=1：携带 ${dirty.length} 个未提交变更强行部署（事后务必补提交）`
      )
    );
  } else {
    fail([
      `工作区有 ${dirty.length} 个未提交变更——未提交的部署正是 11-07 事故的另一半根因：`,
      '这些改动只存在于本目录，其他 worktree/会话看不到，极易再次分叉。',
      '',
      ...dirty.slice(0, 15).map((l) => C.yellow('  ' + l)),
      ...(dirty.length > 15 ? [C.dim(`  … 还有 ${dirty.length - 15} 个`)] : []),
      '',
      '先 git commit（推荐），或确认无误后用紧急通道：',
      C.green('  DEPLOY_ALLOW_DIRTY=1 pnpm cf:deploy'),
    ]);
  }
}

const aheadOfMain = inCI
  ? 'CI'
  : git(['rev-list', '--count', 'origin/main..HEAD']);
console.log(
  C.green(
    `✓ 部署前置检查通过：${branch || 'detached'} @ ${head.slice(0, 8)}（领先 origin/main ${aheadOfMain} 个提交，未提交变更 ${process.env.DEPLOY_ALLOW_DIRTY === '1' ? dirty.length : 0} 个）`
  )
);
