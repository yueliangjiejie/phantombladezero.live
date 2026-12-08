import { getCloudflareContext } from '@opennextjs/cloudflare';

export const dynamic = 'force-dynamic';

const headers = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers });

// The plan's events are lowercase snake_case — page_view plus the named key
// actions. Anything else is a typo or a probe, so reject it early.
const NAME = /^[a-z][a-z0-9_]{0,63}$/;
const MAX_PATH = 512;
const MAX_PROPS = 2_000;
const MAX_BODY = 8_000;

// Only the D1 surface this route uses, so it type-checks without depending on
// which binding name the generated CloudflareEnv happens to declare.
type EventDatabase = {
  prepare(sql: string): {
    bind(...values: unknown[]): { run(): Promise<unknown> };
  };
};

type EventEnv = {
  DB?: EventDatabase;
  COMMUNITY_DB?: EventDatabase;
};

/**
 * Shipsite's event table lives in the site's D1. The Worker binds it as DB; an
 * install that still carries the original binding name exposes the same
 * database as COMMUNITY_DB, so accept either and keep the record flowing.
 */
async function eventDatabase(): Promise<EventDatabase | undefined> {
  const { env } = await getCloudflareContext({ async: true });
  const { DB: db, COMMUNITY_DB: fallback } = env as unknown as EventEnv;
  return db ?? fallback;
}

// "evt_" + 16 hex: the plan's id format, so a row is identifiable on its own.
function eventId() {
  const hex = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  return `evt_${hex}`;
}

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY)
    return json({ error: 'Event is too large' }, 413);
  const db = await eventDatabase();
  if (!db) return json({ error: 'Events are not configured' }, 503);
  // Bots POST garbage at open endpoints daily, and request.json() throws on a
  // non-JSON body. Answer those with a clean 400 instead of a Worker 500.
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Expected a JSON body' }, 400);
  }
  const { name, path, props } = (payload ?? {}) as {
    name?: unknown;
    path?: unknown;
    props?: unknown;
  };
  if (typeof name !== 'string' || !NAME.test(name))
    return json({ error: 'Event name is invalid' }, 400);
  if (
    typeof path !== 'string' ||
    path.length > MAX_PATH ||
    !path.startsWith('/')
  )
    return json({ error: 'Event path is invalid' }, 400);
  let serializedProps = '{}';
  if (props !== undefined && props !== null) {
    if (typeof props !== 'object' || Array.isArray(props))
      return json({ error: 'Event props are invalid' }, 400);
    serializedProps = JSON.stringify(props);
    if (serializedProps.length > MAX_PROPS)
      return json({ error: 'Event props are too large' }, 413);
  }
  const id = eventId();
  await db
    .prepare(
      `INSERT INTO shipsite_events (id,name,path,props,occurred_at)
       VALUES (?,?,?,?,?)`
    )
    .bind(id, name, path, serializedProps, new Date().toISOString())
    .run();
  return json({ ok: true, id }, 202);
}
