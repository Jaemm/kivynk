import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

type YouTubeItem = { id?: string | { videoId?: string }; snippet?: { title?: string; publishedAt?: string; channelTitle?: string; thumbnails?: { high?: { url?: string }; medium?: { url?: string } }; resourceId?: { videoId?: string } }; contentDetails?: { videoId?: string } };
type YouTubeResponse = { items?: YouTubeItem[] };

async function youtubeRequest(url: URL) {
  const response = await fetch(url, { next: { revalidate: 3600 } });
  if (!response.ok) throw new Error('YouTube API request failed.');
  return response.json() as Promise<YouTubeResponse>;
}

export async function GET() {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'YOUTUBE_API_KEY is not configured.' }, { status: 503 });

  try {
    const artists = await db.query<{ name: string; youtube_channel_id: string }>({ text: 'SELECT name, youtube_channel_id FROM artists WHERE youtube_channel_id IS NOT NULL ORDER BY name ASC' });
    if (!artists.rows.length) return NextResponse.json({ data: [] });

    const channelUrl = new URL('https://youtube.googleapis.com/youtube/v3/channels');
    channelUrl.searchParams.set('part', 'contentDetails');
    channelUrl.searchParams.set('id', artists.rows.map((artist) => artist.youtube_channel_id).join(','));
    channelUrl.searchParams.set('key', apiKey);
    const channelPayload = await youtubeRequest(channelUrl);
    const uploadsByChannel = new Map<string, string>();
    channelPayload.items?.forEach((item) => {
      const playlistId = (item as YouTubeItem & { contentDetails?: { relatedPlaylists?: { uploads?: string } } }).contentDetails?.relatedPlaylists?.uploads;
      const channelId = typeof item.id === 'string' ? item.id : undefined;
      if (playlistId && channelId) uploadsByChannel.set(channelId, playlistId);
    });

    const playlistResults = await Promise.all(Array.from(uploadsByChannel.entries()).map(async ([channelId, playlistId]) => {
      const playlistUrl = new URL('https://youtube.googleapis.com/youtube/v3/playlistItems');
      playlistUrl.searchParams.set('part', 'snippet,contentDetails');
      playlistUrl.searchParams.set('playlistId', playlistId);
      playlistUrl.searchParams.set('maxResults', '10');
      playlistUrl.searchParams.set('key', apiKey);
      const payload = await youtubeRequest(playlistUrl);
      return { channelId, items: payload.items ?? [] };
    }));
    const videos = playlistResults.flatMap((result) => result.items.map((item) => ({ item, channelId: result.channelId }))).filter(({ item }) => item.snippet?.resourceId?.videoId || item.contentDetails?.videoId);
    const videoIds = videos.map(({ item }) => item.snippet?.resourceId?.videoId ?? item.contentDetails?.videoId).filter(Boolean) as string[];
    if (!videoIds.length) return NextResponse.json({ data: [] });

    const statisticsPayloads = await Promise.all(Array.from({ length: Math.ceil(videoIds.length / 50) }, (_, index) => {
      const videosUrl = new URL('https://youtube.googleapis.com/youtube/v3/videos');
      videosUrl.searchParams.set('part', 'snippet,statistics');
      videosUrl.searchParams.set('id', videoIds.slice(index * 50, index * 50 + 50).join(','));
      videosUrl.searchParams.set('key', apiKey);
      return youtubeRequest(videosUrl);
    }));
    const data = statisticsPayloads.flatMap((payload) => payload.items ?? []).map((item) => {
      const videoId = (typeof item.id === 'string' ? item.id : item.id?.videoId) ?? item.contentDetails?.videoId;
      const statistics = (item as YouTubeItem & { statistics?: { viewCount?: string } }).statistics;
      return { videoId, title: item.snippet?.title ?? 'Untitled video', channelTitle: item.snippet?.channelTitle ?? '', publishedAt: item.snippet?.publishedAt ?? null, viewCount: Number(statistics?.viewCount ?? 0), thumbnailUrl: item.snippet?.thumbnails?.high?.url ?? item.snippet?.thumbnails?.medium?.url ?? null, watchUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : null };
    }).filter((video) => video.videoId && video.watchUrl).sort((a, b) => b.viewCount - a.viewCount).slice(0, 10);
    return NextResponse.json({ data }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load popular YouTube videos.' }, { status: 502 });
  }
}
