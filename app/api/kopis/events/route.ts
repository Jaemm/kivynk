import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/db';
import { dateAfter, fetchKopisEvents, todayUtc } from '../../../lib/kopis';

export const revalidate = 300;

export async function GET(request: NextRequest) {
  const from = request.nextUrl.searchParams.get('from');
  const to = request.nextUrl.searchParams.get('to');
  const values: string[] = [];
  const conditions: string[] = [];
  if (from) { values.push(from); conditions.push(`start_date >= $${values.length}::date`); }
  if (to) { values.push(to); conditions.push(`start_date <= $${values.length}::date`); }
  try {
    const kpopCondition = "event_kind IN ('concert', 'fan-event') AND COALESCE(end_date, start_date) >= CURRENT_DATE AND (EXISTS (SELECT 1 FROM artists WHERE LOWER(kopis_events.title) ~ ('(^|[^a-z0-9])' || LOWER(artists.name) || '([^a-z0-9]|$)')) OR LOWER(kopis_events.title) ~ '(mamamoo|마마무|taeyong|태용|zerobaseone|zero base one|kickflip|winwin|lee youngji|youngji)')";
    const result = await db.query({ text: `SELECT id, kopis_id, title, event_kind, start_date::text, end_date::text, venue, city, poster_url, source_url, synced_at FROM kopis_events WHERE ${[kpopCondition, ...conditions].join(' AND ')} ORDER BY start_date ASC, title ASC`, values });
    return NextResponse.json({ data: result.rows }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load KOPIS events.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  if (!process.env.KOPIS_API_KEY) return NextResponse.json({ error: 'KOPIS_API_KEY is not configured.' }, { status: 503 });
  const params = request.nextUrl.searchParams;
  const from = params.get('from') || todayUtc();
  const to = params.get('to') || dateAfter(from, 90);
  if (!isDate(from) || !isDate(to) || from > to) return NextResponse.json({ error: 'Use valid from and to dates in YYYY-MM-DD format.' }, { status: 400 });
  try {
    let cursor = from;
    let count = 0;
    while (cursor <= to) {
      const chunkEnd = to < dateAfter(cursor, 30) ? to : dateAfter(cursor, 30);
      const events = await fetchKopisEvents(cursor, chunkEnd);
      for (const event of events) {
        await db.query({ text: `INSERT INTO kopis_events (kopis_id, title, event_kind, start_date, end_date, venue, city, poster_url, source_url, raw_payload, synced_at, updated_at) VALUES ($1,$2,$3,$4::date,$5::date,$6,$7,$8,$9,$10::jsonb,NOW(),NOW()) ON CONFLICT (kopis_id) DO UPDATE SET title=EXCLUDED.title,event_kind=EXCLUDED.event_kind,start_date=EXCLUDED.start_date,end_date=EXCLUDED.end_date,venue=EXCLUDED.venue,city=EXCLUDED.city,poster_url=EXCLUDED.poster_url,source_url=EXCLUDED.source_url,raw_payload=EXCLUDED.raw_payload,synced_at=NOW(),updated_at=NOW()`, values: [event.kopisId, event.title, event.eventKind, event.startDate, event.endDate, event.venue, event.city, event.posterUrl, event.sourceUrl, JSON.stringify(event.rawPayload)] });
        count += 1;
      }
      cursor = dateAfter(chunkEnd, 1);
    }
    return NextResponse.json({ synced: count, from, to });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'KOPIS sync failed.' }, { status: 502 });
  }
}

function isDate(value: string) { return /^\d{4}-\d{2}-\d{2}$/.test(value); }
