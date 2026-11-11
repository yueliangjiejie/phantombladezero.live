import { getCloudflareContext } from '@opennextjs/cloudflare';

import {
  currentBeijingBoardStart,
  wallSelection,
  type LegendEntry,
} from '@/shared/lib/legends';

export const dynamic = 'force-dynamic';

const headers = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers });

async function database() {
  const { env } = await getCloudflareContext({ async: true });
  return env;
}

export async function GET(request: Request) {
  const { COMMUNITY_DB: db } = await database();
  if (!db) return json({ error: 'Community is not configured' }, 503);
  const url = new URL(request.url);
  const board = url.searchParams.get('board');
  if (board === 'all' || board === 'daily') {
    const page = Math.max(
      1,
      Math.min(10, Number(url.searchParams.get('page')) || 1)
    );
    const since = board === 'daily' ? currentBeijingBoardStart() : 0;
    const dateColumn = board === 'daily' ? 'approved_at' : 'created_at';
    const { results } = await db
      .prepare(
        `SELECT id, name, message, score, badge, created_at FROM community_entries
       WHERE status = 'approved' AND score IS NOT NULL AND ${dateColumn} >= ?
       ORDER BY score DESC, created_at ASC LIMIT 10 OFFSET ?`
      )
      .bind(since, (page - 1) * 10)
      .all<LegendEntry>();
    const count = await db
      .prepare(
        `SELECT COUNT(*) AS total FROM community_entries
       WHERE status = 'approved' AND score IS NOT NULL AND ${dateColumn} >= ?`
      )
      .bind(since)
      .first<{ total: number }>();
    return json({
      entries: results,
      page,
      total: Math.min(100, count?.total ?? 0),
      nextReset:
        board === 'daily' ? new Date(since + 86_400_000).toISOString() : null,
    });
  }
  const { results } = await db
    .prepare(
      `SELECT id, name, message, score, badge, created_at FROM community_entries
     WHERE status = 'approved' ORDER BY created_at DESC LIMIT 200`
    )
    .all<LegendEntry>();
  return json({ entries: wallSelection(results) });
}

function validProof(bytes: Uint8Array, mime: string) {
  if (mime === 'image/png')
    return (
      bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71
    );
  if (mime === 'image/jpeg')
    return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (mime === 'image/webp')
    return (
      new TextDecoder().decode(bytes.slice(0, 4)) === 'RIFF' &&
      new TextDecoder().decode(bytes.slice(8, 12)) === 'WEBP'
    );
  return false;
}

async function sha256(value: string) {
  const data = new TextEncoder().encode(value);
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    ''
  );
}

export async function POST(request: Request) {
  const { COMMUNITY_DB: db, COMMUNITY_HASH_SECRET: secret } = await database();
  if (!db || !secret)
    return json({ error: 'Community is not configured' }, 503);
  if (Number(request.headers.get('content-length')) > 350_000)
    return json({ error: 'Upload is too large' }, 413);
  const ip =
    request.headers.get('cf-connecting-ip') ??
    (process.env.NODE_ENV === 'development' ? 'local' : '');
  if (!ip) return json({ error: 'Missing client address' }, 400);
  // Bots POST JSON/garbage to open endpoints daily; formData() throws on
  // non-form bodies, which surfaced as Worker 500s in the Cloudflare error
  // graph. Answer those with a clean 400 instead.
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'Expected multipart form data' }, 400);
  }
  if (form.get('website')) return json({ ok: true });
  const name = String(form.get('name') ?? '').trim();
  const message = String(form.get('message') ?? '').trim();
  const scoreValue = String(form.get('score') ?? '').trim();
  const score = scoreValue ? Number(scoreValue) : null;
  if (
    name.length < 2 ||
    name.length > 24 ||
    message.length < 4 ||
    message.length > 300
  )
    return json({ error: 'Name or message length is invalid' }, 400);
  if (
    score !== null &&
    (!Number.isSafeInteger(score) || score < 0 || score > 1_000_000_000)
  )
    return json({ error: 'Score is invalid' }, 400);
  if (
    /https?:\/\/|www\.|博彩|赌博|色情|代练|外挂|cheat|casino|betting/i.test(
      `${name} ${message}`
    )
  )
    return json({ error: 'Content is not allowed' }, 400);
  const upload = form.get('proof');
  const file = upload instanceof File && upload.size > 0 ? upload : null;
  if (score !== null && !file)
    return json({ error: 'A score requires a screenshot' }, 400);
  // Optional self-reported badge (fan card-collection completion). Whitelist only.
  const badgeRaw = String(form.get('badge') ?? '').trim();
  const badge = badgeRaw === 'gacha' ? 'gacha' : null;
  if (file && (file.size < 100 || file.size > 250_000))
    return json({ error: 'Screenshot must be under 250 KB' }, 400);
  const bytes = file ? new Uint8Array(await file.arrayBuffer()) : null;
  if (bytes && !validProof(bytes, file?.type ?? ''))
    return json({ error: 'Screenshot format is invalid' }, 400);
  const ipHash = await sha256(`${secret}:${ip}`);
  const banned = await db
    .prepare(
      `SELECT 1 FROM community_bans WHERE (kind='ip' AND value=?) OR (kind='name' AND value=?) LIMIT 1`
    )
    .bind(ipHash, name.toLowerCase())
    .first();
  if (banned) return json({ error: 'Submission is unavailable' }, 403);
  const today = Date.now() - 86_400_000;
  const rate = await db
    .prepare(
      `SELECT COUNT(*) AS total FROM community_entries WHERE ip_hash=? AND created_at>=?`
    )
    .bind(ipHash, today)
    .first<{ total: number }>();
  if ((rate?.total ?? 0) >= 3)
    return json({ error: 'Daily submission limit reached' }, 429);
  const contentHash = await sha256(
    `${name.toLowerCase()}|${message.toLowerCase().replace(/\s+/g, ' ')}|${score ?? ''}`
  );
  const duplicate = await db
    .prepare(`SELECT 1 FROM community_entries WHERE content_hash=?`)
    .bind(contentHash)
    .first();
  if (duplicate) return json({ error: 'Duplicate submission' }, 409);
  const id = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO community_entries (id,name,message,score,badge,proof_mime,proof,status,created_at,ip_hash,content_hash)
     VALUES (?,?,?,?,?,?,?,'pending',?,?,?)`
    )
    .bind(
      id,
      name,
      message,
      score,
      badge,
      file?.type ?? null,
      bytes,
      Date.now(),
      ipHash,
      contentHash
    )
    .run();
  return json({ ok: true, status: 'pending' }, 202);
}
