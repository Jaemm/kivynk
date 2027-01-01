import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const { id } = await params;
  const result = await db.query('DELETE FROM events WHERE id = $1 RETURNING id', [id]);
  if (!result.rowCount) return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const { id } = await params;
  try {
    const body = await request.json() as { artistSlug?: string; title?: string; type?: string; date?: string; startsAtUtc?: string; sourceTimezone?: string; status?: 'confirmed' | 'cancelled'; sourceUrl?: string; tone?: string };
    if (!body.artistSlug || !body.title || !body.type || !body.date) return NextResponse.json({ error: 'artistSlug, title, type, and date are required.' }, { status: 400 });
    if (body.status !== 'cancelled' && !isHttpUrl(body.sourceUrl)) return NextResponse.json({ error: 'Confirmed events require an official source URL.' }, { status: 400 });
    const result = await db.query({
      text: `UPDATE events SET artist_id = artists.id, title = $2, event_type = $3, event_date = $4::date, starts_at_utc = COALESCE($5::timestamptz, events.starts_at_utc), source_timezone = COALESCE($6, events.source_timezone), status = CASE WHEN $7 = 'cancelled' THEN 'cancelled'::event_status ELSE 'confirmed'::event_status END, source_url = $8, tone = COALESCE($9, events.tone), updated_at = NOW() FROM artists WHERE events.id = $1 AND artists.slug = $10 RETURNING events.id, events.title, events.event_date::text AS date, events.status`,
      values: [id, body.title, body.type, body.date, body.startsAtUtc || null, body.sourceTimezone || null, body.status || 'confirmed', body.sourceUrl || null, body.tone || null, body.artistSlug],
    });
    if (!result.rowCount) return NextResponse.json({ error: 'Event or artist not found.' }, { status: 404 });
    return NextResponse.json({ data: result.rows[0] });
  } catch {
    return NextResponse.json({ error: 'Unable to update event.' }, { status: 500 });
  }
}

function isHttpUrl(value?: string) {
  if (!value) return false;
  try { const url = new URL(value); return url.protocol === 'http:' || url.protocol === 'https:'; } catch { return false; }
}
