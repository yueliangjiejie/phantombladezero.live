import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

import {
  ANALYTICS_BOOTSTRAP,
  trackPlausible,
} from '../src/shared/lib/site-analytics';

// No network calls: the installed legacy provider script is only read from an
// explicitly supplied test fixture, and every attempted request is captured.
const vendor = process.env.PBZ_PLAUSIBLE_FIXTURE
  ? readFileSync(process.env.PBZ_PLAUSIBLE_FIXTURE, 'utf8')
  : null;
function mock(
  href: string,
  {
    webdriver = false,
    marker = false,
    session = false,
    referrer = '',
    dnt = false,
  } = {}
) {
  const sends: Record<string, unknown>[] = [];
  const scripts: string[] = [];
  const marks = new Map<string, string>(
    session ? [['__SHIPSITE_PROBE', '1']] : []
  );
  const loc = new URL(href);
  const events = new Map<string, () => void>();
  const doc = {
    readyState: 'complete',
    referrer,
    querySelector: () => (marker ? {} : null),
    body: {},
    documentElement: {},
    createElement: () => {
      const attrs = new Map<string, string>();
      return {
        src: '',
        async: false,
        setAttribute: (k: string, v: string) => attrs.set(k, v),
        getAttribute: (k: string) => attrs.get(k) ?? null,
      };
    },
    head: {
      appendChild(s: { src: string }) {
        scripts.push(s.src);
        if (vendor) {
          (doc as { currentScript?: unknown }).currentScript = s;
          runInNewContext(vendor, context);
        }
      },
    },
    addEventListener: () => {},
  };
  const context: Record<string, any> = {
    location: loc,
    document: doc,
    navigator: { webdriver, doNotTrack: dnt ? '1' : '0' },
    URL,
    URLSearchParams,
    console,
    sessionStorage: {
      getItem: (k: string) => marks.get(k) ?? null,
      setItem: (k: string, v: string) => marks.set(k, v),
    },
    localStorage: {},
    history: {
      pushState(_s: unknown, _t: unknown, path: string) {
        loc.href = new URL(path, loc.href).href;
      },
      replaceState(_s: unknown, _t: unknown, path: string) {
        loc.href = new URL(path, loc.href).href;
      },
    },
    addEventListener: (name: string, fn: () => void) => events.set(name, fn),
    setInterval: () => 1,
    clearInterval: () => {},
    fetch: (_url: string, options: { body: string }) => {
      sends.push(JSON.parse(options.body));
      return Promise.resolve({ status: 202 });
    },
  };
  context.window = context;
  runInNewContext(ANALYTICS_BOOTSTRAP, context);
  return { context, sends, scripts, marks };
}
for (const [label, url, opts] of [
  ['webdriver', 'https://phantombladezero.live/', { webdriver: true }],
  [
    'explicit QA',
    'https://phantombladezero.live/search?shipsite_test=1&q=private',
    {},
  ],
  ['DOM marker', 'https://phantombladezero.live/', { marker: true }],
  ['session marker', 'https://phantombladezero.live/', { session: true }],
  ['preview', 'https://preview.example.org/', {}],
  ['DNT', 'https://phantombladezero.live/', { dnt: true }],
  [
    'private search referrer',
    'https://phantombladezero.live/guides/news',
    { referrer: 'https://phantombladezero.live/search?q=private' },
  ],
] as const) {
  test(label + ' does not load tracker, queue or send', () => {
    const m = mock(url, opts);
    assert.equal(m.scripts.length, 0);
    assert.equal(m.sends.length, 0);
    assert.equal(m.context.pbzCanTrack(), false);
    assert.equal(m.context.plausible, undefined);
  });
}
test('public path-only pageviews, custom events and single loader', () => {
  const m = mock('https://phantombladezero.live/search?q=private-query');
  assert.equal(m.scripts.length, 1);
  if (!vendor) {
    assert.equal(
      m.context.plausible.q[0][1].u,
      'https://phantombladezero.live/search'
    );
    return;
  }
  assert.equal(m.sends.length, 1);
  assert.equal(m.sends[0].u, 'https://phantombladezero.live/search');
  (globalThis as { window?: unknown }).window = m.context;
  try {
    for (const action of [
      'search_complete',
      'boss_toggle',
      'trophy_toggle',
      'external_store_click',
    ])
      trackPlausible('Player Action', { props: { action } });
    assert.equal(m.sends.length, 5);
    assert.deepEqual(
      m.sends.slice(1).map((x) => x.p),
      [
        'search_complete',
        'boss_toggle',
        'trophy_toggle',
        'external_store_click',
      ].map((action) => ({ action }))
    );
    assert.ok(
      m.sends.every((x) => x.u === 'https://phantombladezero.live/search')
    );
    assert.ok(!JSON.stringify(m.sends).includes('private-query'));
    m.context.history.pushState(null, '', '/search?q=other');
    assert.equal(m.sends.length, 5);
    m.context.history.pushState(null, '', '/guides/news');
    assert.equal(m.sends.filter((x) => x.n === 'pageview').length, 2);
    assert.ok(m.sends.every((x) => !String(x.u).includes('?')));
    runInNewContext(ANALYTICS_BOOTSTRAP, m.context);
    assert.equal(m.scripts.length, 1);
  } finally {
    delete (globalThis as { window?: unknown }).window;
  }
});
