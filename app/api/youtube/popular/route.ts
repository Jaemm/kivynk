import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

function repairMojibake(value: string) {
  if (!/[ÃÂâìëð]/.test(value)) return value;
  try {
    const repaired = Buffer.from(value, 'latin1').toString('utf8');
    return repaired.includes('�') ? value : repaired;
  } catch {
    return value;
  }
}

export async function GET() {
  try {
    const result = await db.query<{ video_id: string; title: string; channel_title: string; published_at: string | null; view_count: string; thumbnail_url: string | null; watch_url: string }>({
      text: `WITH ranked_videos AS (
        SELECT video_id, title, channel_title, published_at, view_count, thumbnail_url, watch_url,
          ROW_NUMBER() OVER (
            PARTITION BY LOWER(channel_title)
            ORDER BY published_at DESC NULLS LAST, view_count DESC
          ) AS channel_rank
        FROM youtube_videos
        WHERE title NOT ILIKE '%playlist%'
          AND title NOT ILIKE '%shorts%'
          AND title NOT ILIKE '%create a short%'
      )
      SELECT video_id, title, channel_title, published_at, view_count, thumbnail_url, watch_url
      FROM ranked_videos
      WHERE channel_rank = 1
      ORDER BY published_at DESC NULLS LAST, view_count DESC
      LIMIT 10`,
    });
    return NextResponse.json({ data: result.rows.map((video) => ({ videoId: video.video_id, title: repairMojibake(video.title), channelTitle: repairMojibake(video.channel_title), publishedAt: video.published_at, viewCount: Number(video.view_count), thumbnailUrl: video.thumbnail_url, watchUrl: video.watch_url })) }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load cached YouTube videos.' }, { status: 500 });
  }
}
