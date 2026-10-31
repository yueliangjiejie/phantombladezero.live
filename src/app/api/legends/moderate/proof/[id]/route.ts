import { getCloudflareContext } from '@opennextjs/cloudflare';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const { env } = await getCloudflareContext({ async: true });
  const token =
    request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  if (
    !env.COMMUNITY_DB ||
    !env.COMMUNITY_ADMIN_TOKEN ||
    token !== env.COMMUNITY_ADMIN_TOKEN
  )
    return new Response(null, {
      status: 401,
      headers: { 'Cache-Control': 'no-store' },
    });
  const row = await env.COMMUNITY_DB.prepare(
    `SELECT proof, proof_mime FROM community_entries WHERE id=?`
  )
    .bind(id)
    .first<{ proof: number[] | null; proof_mime: string | null }>();
  if (!row?.proof || !row.proof_mime)
    return new Response(null, { status: 404 });
  return new Response(new Uint8Array(row.proof), {
    headers: {
      'Content-Type': row.proof_mime,
      'Content-Disposition': 'inline',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    },
  });
}
