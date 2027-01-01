import { NextResponse } from 'next/server';
import { db } from '../../lib/db';

export const revalidate = 300;

export async function GET() {
  try {
    const result = await db.query({
      text: `SELECT DISTINCT ON (artists.id)
        artists.id AS artist_id,
        artists.name AS artist,
        COALESCE(events.artwork_url, artists.latest_artwork_url) AS artwork_url,
        artists.latest_artwork_source_url AS artwork_source_url,
        events.title,
        events.event_date::text AS date,
        events.source_url
      FROM events
      JOIN artists ON artists.id = events.artist_id
      WHERE events.status <> 'cancelled'
      ORDER BY artists.id, events.event_date DESC, events.updated_at DESC, events.id DESC`,
    });

    const data = result.rows
      .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(a.artist).localeCompare(String(b.artist)))
      .slice(0, 10)
      .map((item, index) => ({
        rank: index + 1,
        artist: item.artist,
        title: item.title,
        date: item.date,
        artworkUrl: item.artwork_url,
        sourceUrl: item.artwork_source_url ?? item.source_url,
      }));

    return NextResponse.json({ data }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load the release chart.' }, { status: 500 });
  }
}
