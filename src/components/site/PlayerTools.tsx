'use client';

import { useEffect, useState } from 'react';

// Analytics guardrails for Plausible: events leave the browser only from the
// production host (never on localhost, 127.0.0.1, *.shipsite.dev previews or
// any other domain), and the same action name is sent at most once per 2 s
// (double clicks, StrictMode double-invocations). Dedupe state is in-memory
// only — no storage, no cookies, nothing recorded beyond the action name.
const PRODUCTION_HOSTS = new Set([
  'phantombladezero.live',
  'www.phantombladezero.live',
]);
const DEDUPE_WINDOW_MS = 2000;
const lastSentAt = new Map<string, number>();

export function track(action: string) {
  if (
    typeof window === 'undefined' ||
    !PRODUCTION_HOSTS.has(window.location.hostname)
  ) {
    return;
  }
  const now = Date.now();
  const previous = lastSentAt.get(action);
  if (previous !== undefined && now - previous < DEDUPE_WINDOW_MS) {
    return;
  }
  lastSentAt.set(action, now);
  const client = window as Window & {
    plausible?: (name: string, options: object) => void;
  };
  client.plausible?.('Player Action', {
    interactive: false,
    props: {
      action,
      language: location.pathname.startsWith('/zh') ? 'zh' : 'en',
    },
  });
}

const paths = [
  'bosses/boss-order#tracker',
  'guide/trophies-and-achievements',
  'combat/best-builds',
  'guide/artbook',
  'guide/key-art',
  '/support',
  '/system-requirements#pc-check',
  'guide/game-overview#buy',
];
export function PlayerNav({ locale }: { locale: string }) {
  const zh = locale === 'zh';
  const [counts, setCounts] = useState<number[]>([]);
  useEffect(() => {
    function read() {
      setCounts(
        ['boss', 'trophy'].map((k) => {
          try {
            const a = JSON.parse(
              localStorage.getItem('pbz:' + k + '-progress:v1') || '[]'
            );
            return Array.isArray(a) ? new Set(a).size : 0;
          } catch {
            return 0;
          }
        })
      );
    }
    read();
    window.addEventListener('pageshow', read);
    return () => window.removeEventListener('pageshow', read);
  }, []);
  const labels = zh
    ? [
        '首领进度',
        '奖杯清单',
        '按打法配装',
        '数字画册',
        '美术与影像',
        '故障与客服',
        'PC 配置测算',
        '购买与版本',
      ]
    : [
        'Boss tracker',
        'Trophy checklist',
        'Build planner',
        'Digital artbook',
        'Art & trailers',
        'Fixes & support',
        'Check my PC',
        'Compare editions',
      ];
  return (
    <nav
      aria-label={zh ? '玩家工具' : 'Player tools'}
      className="my-5 grid grid-cols-2 gap-2 md:grid-cols-3"
    >
      {paths.map((path, i) => (
        <a
          key={path}
          onClick={() => track('home_' + path.split('/').pop()?.split('#')[0])}
          className="border-site-outline-variant bg-site-surface-container hover:border-site-primary text-site-on-surface flex min-h-14 flex-wrap items-center justify-between gap-1 border px-3 py-2 text-sm"
          href={
            (zh ? '/zh' : '') + (path.startsWith('/') ? '' : '/guides/') + path
          }
        >
          {labels[i]}{' '}
          <span className="text-site-primary">
            {counts[i] ? counts[i] + '/' + [61, 36][i] : '→'}
          </span>
        </a>
      ))}
    </nav>
  );
}

const sets = {
  build: [
    [
      'Starting out',
      '开荒',
      'Sanguine + Sanguine Reach',
      'Keep Sanguine for single targets. At the Weeping Creek Valley outpost, check beside Forge for Sanguine Reach. Switch to the longer blade when a group closes in.',
      '先用初始武器 Sanguine 对付单个敌人。到 Weeping Creek Valley 前哨站后，在 Forge 身旁找 Sanguine Reach，遇到围攻就换长刀。',
    ],
    [
      'Taking hits',
      '容易被击倒',
      'Outlaw Warblade',
      'Try the recovery weapon first. If guard breaks end your runs, test Mother’s Talisman before spending more on damage. Missing the blade? Keep your starter and change only the accessory.',
      '先试带回复的 Outlaw Warblade。常被破防就试 Mother’s Talisman。还没拿到刀时，保留初始武器，先只换饰品。',
    ],
    [
      'Parry timing',
      '擅长弹反',
      'Counterstrike Bracers',
      'Look in Weeping Creek Valley. Pick the bracers for parries before a break. If you attack mostly after a break, try Token of Pursuit from Ruthless Archer Camp instead.',
      '在 Weeping Creek Valley 找护腕，适合敌人破防前的弹反。若主要靠破防后追击，改试 Ruthless Archer Camp 的 Token of Pursuit。',
    ],
    [
      'Endgame',
      '终局',
      'Blazing Edge + Freezing Chaos',
      'Compare burn and freeze against the same target. Keep the other slots fixed for two attempts. If one effect never triggers, swap that weapon out for your most reliable blade.',
      '对同一个敌人分别试灼烧和冰冻，两次挑战保持其他装备不变。如果某种效果始终没触发，就把对应武器换成熟练的刀。',
    ],
  ],
  book: [
    [
      'Standard',
      '标准版',
      'Standard Edition',
      'The base game excludes the digital artbook. Check your purchase history for the upgrade before buying anything. For free reference images use the media links below.',
      '标准版本体不含画册。先查购买记录里有没有豪华升级包。只想看公开美术可以直接打开下方媒体入口。',
    ],
    [
      'Deluxe',
      '豪华版',
      'Digital Deluxe',
      'The artbook is an in-game extra. Check that you launched with the purchasing account and installed the bonus content. No separate PDF is promised.',
      '画册属于游戏内附加内容。核对当前账号是否为购买账号，并检查奖励内容是否已安装。商店没有承诺单独提供 PDF。',
    ],
    [
      'Still missing',
      '找不到画册',
      'Support',
      'Check the edition and installed add-ons. Prepare your platform, game version and a screenshot of the missing item. Send order details only through official support.',
      '核对版本和已安装的附加内容。准备平台、游戏版本和缺失内容截图，订单信息仅提交给官方客服。',
    ],
  ],
  art: [
    [
      'Key art',
      '主视觉',
      '01 / Silhouette',
      'Read the empty space first. The title balances a small figure at the right. Cover the lettering and notice how the gaze moves to the hat.',
      '先看留白。左侧题字平衡右侧的小人物。遮住题字，视线会移到斗笠的轮廓。',
    ],
    [
      'Landscape',
      '场景',
      '02 / Depth',
      'Follow the quay toward the water. Overlapping rooflines separate the bank from the distant skyline. Compare the contrast of the nearest and farthest edges.',
      '沿石岸望向水面。屋顶互相遮挡，把近岸与远景分开。比较近岸和远山的明暗差，就能看出雾气如何拉开距离。',
    ],
    [
      'Combat',
      '战斗',
      '03 / Motion',
      'Follow the diagonal cut, then look at the spacing between figures. Watch the trailer at half speed to see where the blade changes direction.',
      '先沿斜线看刀势，再看人物间距。用半速播放预告，观察刀锋在哪一刻改变方向。',
    ],
  ],
};
export function PlayerGuide({
  kind,
  locale,
}: {
  kind: keyof typeof sets;
  locale: string;
}) {
  const zh = locale === 'zh',
    prefix = zh ? '/zh' : '';
  const [i, select] = useState(0);
  const row = sets[kind][i];
  const [href, label] =
    kind === 'art'
      ? [
          [
            'https://pbz.s-game.com/m/en-US/',
            zh ? '官方媒体中心' : 'Official media',
          ],
          [
            'https://www.youtube.com/watch?v=b68WE-eZ-Cc',
            'The Blade is Drawn ↗',
          ],
          [
            'https://www.youtube.com/watch?v=ZX1k0z2pPY0',
            'Year of the Snake ↗',
          ],
        ][i]
      : kind === 'build'
        ? [
            prefix + '/guides/combat/best-weapons',
            zh ? '查看分阶段武器榜' : 'Compare weapons by stage',
          ]
        : [
            [
              prefix + '/guides/guide/deluxe-edition-upgrade',
              zh ? '核对升级内容' : 'Check the upgrade',
            ],
            [
              prefix + '/guides/guide/key-art',
              zh ? '查看公开美术' : 'Explore public art',
            ],
            [prefix + '/support', zh ? '客服与排查' : 'Get support'],
          ][i];
  return (
    <section className="not-prose border-site-outline-variant bg-site-surface-container my-6 border p-4 sm:p-6">
      <strong>
        {
          (zh
            ? {
                book: '你买的是哪个版本？',
                art: '看懂画面构图',
                build: '你现在遇到了什么情况？',
              }
            : {
                book: 'Which edition do you own?',
                art: 'Read the composition',
                build: 'What are you working on?',
              })[kind]
        }
      </strong>
      <div className="my-4 flex flex-wrap gap-2">
        {sets[kind].map((r, j) => (
          <button
            type="button"
            key={r[0]}
            aria-pressed={i === j}
            onClick={() => {
              select(j);
              track(kind + '_' + j);
            }}
            className={
              'min-h-11 border px-3 text-sm ' +
              (i === j
                ? 'bg-site-primary text-site-on-primary'
                : 'border-site-outline-strong text-site-on-surface')
            }
          >
            {r[zh ? 1 : 0]}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {kind === 'art' && (
          <figure className="mb-4">
            <svg
              viewBox="0 0 420 146"
              aria-hidden="true"
              className="w-full bg-[#192425]"
            >
              <circle cx={i === 1 ? 130 : 306} cy="52" r="33" fill="#d6a56a" />
              <path
                fill="#435453"
                d="M0 97L78 32 120 75 180 40 264 96 330 69 420 100V146H0Z"
              />
              <path
                fill="#293939"
                d="M0 83L87 101 147 75 241 110 334 86 420 64V146H0Z"
              />
              {i === 0 ? (
                <path
                  fill="#0b1112"
                  d="M24 120L274 114 301 76 312 76 340 116 420 107V146H0ZM275 74L306 59 337 74Z"
                />
              ) : i === 1 ? (
                <>
                  <path fill="#94a4a0" d="M0 109H420V146H0Z" />
                  <path
                    fill="#101a1a"
                    d="M0 146V115L284 111 150 146ZM263 108V86H241Q272 83 298 63Q318 81 353 86H332V109Z"
                  />
                </>
              ) : (
                <path
                  stroke="#ecc788"
                  strokeWidth="4"
                  fill="none"
                  d="M54 136Q123 45 366 23M122 126L315 38"
                />
              )}
            </svg>
            <figcaption className="mt-1 text-xs">
              {zh
                ? '原创构图示意 · 非游戏截图'
                : 'Original composition study · not game footage'}
            </figcaption>
          </figure>
        )}
        <b className="text-site-primary">{row[2]}</b>
        <p className="my-3 text-sm leading-6">{row[zh ? 4 : 3]}</p>
        <a
          className="text-site-primary inline-block py-2 underline"
          href={href}
          onClick={() => track(kind + '_resource')}
        >
          {label} →
        </a>
      </div>
    </section>
  );
}

export function SupportEvents() {
  useEffect(() => {
    function click(e: MouseEvent) {
      const action =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>('[data-player-action]')?.dataset
              .playerAction
          : null;
      if (action) track(action);
    }
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);
  return null;
}
