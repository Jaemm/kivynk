import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

type ChartRow = {
  artist_id: string;
  artist: string;
  artwork_url?: string;
  artwork_source_url?: string;
  title: string;
  date: string;
  source_url?: string;
};

const loadCurrentChart = async () => {
  const result = await db.query<ChartRow>({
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

  return result.rows
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(a.artist).localeCompare(String(b.artist)))
    .slice(0, 10)
    .map((item, index) => ({
      rank: index + 1,
      artistId: item.artist_id,
      artist: item.artist,
      title: item.title,
      artworkUrl: item.artwork_url,
      sourceUrl: item.artwork_source_url ?? item.source_url,
    }));
};

export async function GET(request: Request) {
  try {
    const limit = Math.min(Math.max(Number(new URL(request.url).searchParams.get('limit') ?? 30), 1), 30);
    const result = await db.query({
      text: `SELECT snapshots.snapshot_date::text AS date,
        json_agg(json_build_object(
          'rank', items.rank,
          'artist', items.artist_name,
          'title', items.title,
          'artworkUrl', items.artwork_url,
          'sourceUrl', items.source_url
        ) ORDER BY items.rank) AS items
      FROM chart_snapshots snapshots
      JOIN chart_snapshot_items items ON items.snapshot_id = snapshots.id
      GROUP BY snapshots.id, snapshots.snapshot_date
      ORDER BY snapshots.snapshot_date DESC
      LIMIT $1`,
      values: [limit],
    });
    return NextResponse.json({ data: result.rows });
  } catch {
    return NextResponse.json({ error: 'Unable to load chart history.' }, { status: 500 });
  }
}

export async function POST() {
  const client = await db.connect();
  try {
    const chart = await loadCurrentChart();
    if (!chart.length) return NextResponse.json({ error: 'No chart data available.' }, { status: 404 });

    await client.query('BEGIN');
    const snapshot = await client.query<{ id: string }>({
      text: `INSERT INTO chart_snapshots (snapshot_date)
        VALUES (CURRENT_DATE)
        ON CONFLICT (snapshot_date) DO UPDATE SET created_at = NOW()
        RETURNING id`,
    });
    const snapshotId = snapshot.rows[0].id;
    await client.query({ text: 'DELETE FROM chart_snapshot_items WHERE snapshot_id = $1', values: [snapshotId] });
    for (const item of chart) {
      await client.query({
        text: `INSERT INTO chart_snapshot_items (snapshot_id, rank, artist_id, artist_name, title, artwork_url, source_url)
          VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        values: [snapshotId, item.rank, item.artistId, item.artist, item.title, item.artworkUrl ?? null, item.sourceUrl ?? null],
      });
    }
    await client.query('COMMIT');
    return NextResponse.json({ data: { date: new Date().toISOString().slice(0, 10), items: chart } }, { status: 201 });
  } catch {
    await client.query('ROLLBACK');
    return NextResponse.json({ error: 'Unable to save chart history.' }, { status: 500 });
  } finally {
    client.release();
  }
}
