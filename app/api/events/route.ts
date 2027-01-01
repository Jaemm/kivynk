import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/db';
import { lookupArtworkFromSource } from '../../lib/itunes';

export const revalidate = 300;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const artist = searchParams.get('artist');
  const requestedLimit = Number(searchParams.get('limit') ?? '0');
  const limit = Number.isInteger(requestedLimit) && requestedLimit > 0 ? Math.min(requestedLimit, 100) : null;
  const conditions: string[] = [];
  const values: string[] = [];

  if (from) { values.push(from); conditions.push(`events.event_date >= $${values.length}::date`); }
  if (to) { values.push(to); conditions.push(`events.event_date <= $${values.length}::date`); }
  if (artist) { values.push(artist); conditions.push(`artists.slug = $${values.length}`); }

  try {
    const result = await db.query({
      text: `SELECT events.id, artists.slug AS artist_slug, artists.name AS artist, artists.genre, artists.agency, COALESCE(events.artwork_url, artists.latest_artwork_url) AS artwork_url, artists.latest_artwork_source_url AS artwork_source_url, events.title, events.event_type AS type, events.event_date::text AS date, events.starts_at_utc, events.source_timezone, events.timezone_mode, CASE WHEN events.status = 'cancelled' THEN 'cancelled'::event_status ELSE 'confirmed'::event_status END AS status, events.source_url, events.tone FROM events JOIN artists ON artists.id = events.artist_id ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''} ORDER BY events.event_date ASC, events.title ASC${limit ? ` LIMIT ${limit}` : ''}`,
      values,
    });
    return NextResponse.json({ data: result.rows }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load events.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const body = await request.json() as { artistSlug?: string; title?: string; type?: string; date?: string; startsAtUtc?: string; sourceTimezone?: string; timezoneMode?: 'date' | 'datetime'; status?: 'confirmed' | 'cancelled'; sourceUrl?: string; tone?: string };
    if (!body.artistSlug || !body.title || !body.type || !body.date) return NextResponse.json({ error: 'artistSlug, title, type, and date are required.' }, { status: 400 });
    if (body.status !== 'cancelled' && !isHttpUrl(body.sourceUrl)) return NextResponse.json({ error: 'Confirmed events require an official source URL.' }, { status: 400 });

    const artwork = await lookupArtworkFromSource(body.sourceUrl);
    const result = await db.query({
      text: `INSERT INTO events (artist_id, title, event_type, event_date, starts_at_utc, source_timezone, timezone_mode, status, source_url, artwork_url, tone) SELECT id, $2, $3, $4::date, $5::timestamptz, COALESCE($6, 'Asia/Seoul'), COALESCE($7, 'date'), CASE WHEN $8 = 'cancelled' THEN 'cancelled'::event_status ELSE 'confirmed'::event_status END, $9, $10, COALESCE($11, 'blue') FROM artists WHERE slug = $1 RETURNING id, title, event_date::text AS date, status`,
      values: [body.artistSlug, body.title, body.type, body.date, body.startsAtUtc || null, body.sourceTimezone || null, body.timezoneMode || null, body.status || 'confirmed', body.sourceUrl || null, artwork?.artworkUrl || null, body.tone || null],
    });
    if (!result.rowCount) return NextResponse.json({ error: 'Artist not found.' }, { status: 404 });
    if (artwork?.artworkUrl) {
      await db.query({
        text: `UPDATE artists SET latest_artwork_url = $1, latest_artwork_source_url = $2, latest_artwork_synced_at = NOW() WHERE slug = $3 AND NOT EXISTS (SELECT 1 FROM events newer JOIN artists newer_artist ON newer_artist.id = newer.artist_id WHERE newer_artist.slug = $3 AND newer.event_date > $4::date AND newer.source_url IS NOT NULL)`,
        values: [artwork.artworkUrl, artwork.sourceUrl || body.sourceUrl, body.artistSlug, body.date],
      });
    }
    return NextResponse.json({ data: result.rows[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to create event.' }, { status: 500 });
  }
}

function isHttpUrl(value?: string) {
  if (!value) return false;
  try { const url = new URL(value); return url.protocol === 'http:' || url.protocol === 'https:'; } catch { return false; }
}
