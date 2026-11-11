import { getCloudflareContext } from '@opennextjs/cloudflare';

export const dynamic = 'force-dynamic';

const headers = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers });

async function authorized(request: Request) {
  const { env } = await getCloudflareContext({ async: true });
  const token =
    request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  if (
    !env.COMMUNITY_DB ||
    !env.COMMUNITY_ADMIN_TOKEN ||
    token !== env.COMMUNITY_ADMIN_TOKEN
  )
    return null;
  return env.COMMUNITY_DB;
}

export async function GET(request: Request) {
  const db = await authorized(request);
  if (!db) return json({ error: 'Unauthorized' }, 401);
  const status =
    new URL(request.url).searchParams.get('status') === 'approved'
      ? 'approved'
      : 'pending';
  const { results } = await db
    .prepare(
      `SELECT id,name,message,score,proof_mime,created_at,status FROM community_entries
     WHERE status=? ORDER BY created_at DESC LIMIT 100`
    )
    .bind(status)
    .all();
  return json({ entries: results });
}

export async function POST(request: Request) {
  const db = await authorized(request);
  if (!db) return json({ error: 'Unauthorized' }, 401);
  const body = (await request.json().catch(() => null)) as {
    id?: string;
    action?: string;
  } | null;
  if (
    !body?.id ||
    !/^[0-9a-f-]{36}$/.test(body.id) ||
    !['approve', 'reject', 'hide', 'ban-ip', 'ban-name'].includes(
      body.action ?? ''
    )
  )
    return json({ error: 'Invalid action' }, 400);
  const row = await db
    .prepare(`SELECT name, ip_hash, status FROM community_entries WHERE id=?`)
    .bind(body.id)
    .first<{ name: string; ip_hash: string; status: string }>();
  if (!row || (body.action === 'approve' && row.status !== 'pending'))
    return json({ error: 'Entry not found' }, 404);
  if (body.action === 'ban-ip' || body.action === 'ban-name') {
    const kind = body.action === 'ban-ip' ? 'ip' : 'name';
    const value = kind === 'ip' ? row.ip_hash : row.name.toLowerCase();
    await db
      .prepare(`INSERT OR IGNORE INTO community_bans(kind,value) VALUES(?,?)`)
      .bind(kind, value)
      .run();
  }
  await db
    .prepare(
      `UPDATE community_entries SET status=?, approved_at=CASE WHEN ?='approved' THEN ? ELSE approved_at END, proof=CASE WHEN ?='approved' THEN proof ELSE NULL END WHERE id=?`
    )
    .bind(
      body.action === 'approve' ? 'approved' : 'rejected',
      body.action === 'approve' ? 'approved' : 'rejected',
      Date.now(),
      body.action === 'approve' ? 'approved' : 'rejected',
      body.id
    )
    .run();
  return json({ ok: true });
}
