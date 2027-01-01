import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await db.query<{ video_id: string; title: string; channel_title: string; published_at: string | null; view_count: string; thumbnail_url: string | null; watch_url: string }>({
      text: 'SELECT video_id, title, channel_title, published_at, view_count, thumbnail_url, watch_url FROM youtube_videos ORDER BY view_count DESC, published_at DESC NULLS LAST LIMIT 10',
    });
    return NextResponse.json({ data: result.rows.map((video) => ({ videoId: video.video_id, title: video.title, channelTitle: video.channel_title, publishedAt: video.published_at, viewCount: Number(video.view_count), thumbnailUrl: video.thumbnail_url, watchUrl: video.watch_url })) }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load cached YouTube videos.' }, { status: 500 });
  }
}
