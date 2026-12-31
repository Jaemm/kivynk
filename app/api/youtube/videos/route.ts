import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/db';

type YouTubeItem = {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    description?: string;
    publishedAt?: string;
    channelTitle?: string;
    thumbnails?: { medium?: { url?: string }; high?: { url?: string } };
    resourceId?: { videoId?: string };
  };
  contentDetails?: { videoId?: string };
};

type YouTubeResponse = { items?: YouTubeItem[] };

async function youtubeRequest(url: URL) {
  const response = await fetch(url, { next: { revalidate: 3600 } });
  if (!response.ok) throw new Error('YouTube API request failed.');
  return response.json() as Promise<YouTubeResponse>;
}

function normalizeVideos(payload: YouTubeResponse, artist: string, source: 'official-channel' | 'search') {
  return (payload.items ?? []).map((item) => {
    const videoId = item.id?.videoId ?? item.snippet?.resourceId?.videoId ?? item.contentDetails?.videoId;
    return {
      videoId,
      title: item.snippet?.title ?? 'Untitled video',
      description: item.snippet?.description ?? '',
      publishedAt: item.snippet?.publishedAt ?? null,
      channelTitle: item.snippet?.channelTitle ?? artist,
      thumbnailUrl: item.snippet?.thumbnails?.high?.url ?? item.snippet?.thumbnails?.medium?.url ?? null,
      watchUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : null,
      source,
    };
  }).filter((video) => video.videoId && video.watchUrl);
}

export async function GET(request: NextRequest) {
  const artist = request.nextUrl.searchParams.get('artist')?.trim();
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!artist) return NextResponse.json({ error: 'artist is required.' }, { status: 400 });
  if (!apiKey) return NextResponse.json({ error: 'YOUTUBE_API_KEY is not configured.' }, { status: 503 });

  try {
    const artistResult = await db.query<{ youtube_channel_id: string | null }>({ text: 'SELECT youtube_channel_id FROM artists WHERE LOWER(name) = LOWER($1) LIMIT 1', values: [artist] });
    const channelId = artistResult.rows[0]?.youtube_channel_id;

    if (channelId) {
      const channelUrl = new URL('https://youtube.googleapis.com/youtube/v3/channels');
      channelUrl.searchParams.set('part', 'contentDetails');
      channelUrl.searchParams.set('id', channelId);
      channelUrl.searchParams.set('key', apiKey);
      const channelPayload = await youtubeRequest(channelUrl);
      const uploadsPlaylistId = (channelPayload.items?.[0] as YouTubeItem & { contentDetails?: { relatedPlaylists?: { uploads?: string } } })?.contentDetails?.relatedPlaylists?.uploads;

      if (uploadsPlaylistId) {
        const playlistUrl = new URL('https://youtube.googleapis.com/youtube/v3/playlistItems');
        playlistUrl.searchParams.set('part', 'snippet,contentDetails');
        playlistUrl.searchParams.set('playlistId', uploadsPlaylistId);
        playlistUrl.searchParams.set('maxResults', '6');
        playlistUrl.searchParams.set('key', apiKey);
        const playlistPayload = await youtubeRequest(playlistUrl);
        return NextResponse.json({ data: normalizeVideos(playlistPayload, artist, 'official-channel') }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } });
      }
    }

    const searchUrl = new URL('https://youtube.googleapis.com/youtube/v3/search');
    searchUrl.searchParams.set('part', 'snippet');
    searchUrl.searchParams.set('q', `${artist} official music video`);
    searchUrl.searchParams.set('type', 'video');
    searchUrl.searchParams.set('videoCategoryId', '10');
    searchUrl.searchParams.set('order', 'date');
    searchUrl.searchParams.set('maxResults', '6');
    searchUrl.searchParams.set('key', apiKey);
    const searchPayload = await youtubeRequest(searchUrl);
    return NextResponse.json({ data: normalizeVideos(searchPayload, artist, 'search') }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load YouTube videos.' }, { status: 502 });
  }
}
