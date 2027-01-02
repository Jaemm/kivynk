import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';
import { dateAfter, fetchKopisEvents, todayUtc } from '../../../lib/kopis';

export const dynamic = 'force-dynamic';

type ReleaseGroup = { id: string; title: string; 'first-release-date'?: string; 'primary-type'?: string };
type MusicBrainzArtist = { id: string; name: string };
type ItunesAlbum = { collectionId?: number; collectionName?: string; artistName?: string; releaseDate?: string; collectionType?: string; trackCount?: number; collectionViewUrl?: string; artworkUrl100?: string; copyright?: string };
type YouTubeItem = { id?: string | { videoId?: string }; snippet?: { title?: string; publishedAt?: string; channelTitle?: string; channelId?: string; thumbnails?: { high?: { url?: string }; medium?: { url?: string } }; resourceId?: { videoId?: string } }; contentDetails?: { videoId?: string; relatedPlaylists?: { uploads?: string } }; statistics?: { viewCount?: string } };

const musicBrainzHeaders = {
  Accept: 'application/json',
  'User-Agent': process.env.MUSICBRAINZ_USER_AGENT ?? 'Kivynk/1.0 (admin sync)',
};

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const normalizeArtistName = (value: string) => value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase();

async function resolveMusicBrainzId(name: string) {
  const query = new URLSearchParams({ query: `artist:${name}`, fmt: 'json', limit: '10' });
  const response = await fetchMusicBrainz(`https://musicbrainz.org/ws/2/artist?${query.toString()}`);
  if (!response.ok) throw new Error(`MusicBrainz search returned ${response.status}.`);
  const payload = await response.json() as { artists?: MusicBrainzArtist[] };
  const matches = (payload.artists ?? []).filter((artist) => artist.name.trim().toLocaleLowerCase() === name.trim().toLocaleLowerCase());
  return matches.length === 1 ? matches[0].id : null;
}

async function fetchMusicBrainz(url: string) {
  let response: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    response = await fetch(url, { headers: musicBrainzHeaders, next: { revalidate: 86400 } });
    if (response.ok || (response.status !== 429 && response.status !== 503)) return response;
    await wait(2000 * (attempt + 1));
  }
  return response as Response;
}

async function syncItunesArtist(artist: { id: string; name: string }) {
  const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(artist.name)}&entity=album&country=US&limit=25`;
  const response = await fetch(endpoint, { headers: { Accept: 'application/json' }, next: { revalidate: 3600 } });
  if (!response.ok) throw new Error(`iTunes returned ${response.status}.`);
  const payload = await response.json() as { results?: ItunesAlbum[] };
  let count = 0;
  for (const album of payload.results ?? []) {
    if (!album.collectionId || !album.collectionName || !album.artistName || normalizeArtistName(album.artistName) !== normalizeArtistName(artist.name)) continue;
    const releaseDate = album.releaseDate?.slice(0, 10);
    const artworkUrl = album.artworkUrl100?.replace(/\/\d+x\d+(?:bb|-75)?\./, '/600x600bb.');
    const albumType = album.collectionType === 'Single' || album.trackCount === 1 || /\s-\sSingle$/i.test(album.collectionName) ? 'Single' : album.collectionType ?? 'Album';
    await db.query({ text: `INSERT INTO itunes_albums (collection_id, artist_id, title, release_date, album_type, source_url, artwork_url, copyright, synced_at, updated_at) VALUES ($1,$2,$3,$4::date,$5,$6,$7,$8,NOW(),NOW()) ON CONFLICT (collection_id) DO UPDATE SET artist_id=EXCLUDED.artist_id,title=EXCLUDED.title,release_date=EXCLUDED.release_date,album_type=EXCLUDED.album_type,source_url=EXCLUDED.source_url,artwork_url=EXCLUDED.artwork_url,copyright=EXCLUDED.copyright,synced_at=NOW(),updated_at=NOW()`, values: [String(album.collectionId), artist.id, album.collectionName, releaseDate || null, albumType, album.collectionViewUrl || null, artworkUrl || null, album.copyright || null] });
    if (releaseDate) {
      const eventType = albumType === 'Single' ? 'Single release' : albumType === 'Album' ? 'Album release' : `${albumType} release`;
      await db.query({ text: `INSERT INTO events (artist_id, title, event_type, event_date, source_timezone, timezone_mode, status, source_url, artwork_url, tone) VALUES ($1,$2,$3,$4::date,'UTC','date','confirmed',$5,$6,'blue') ON CONFLICT (artist_id, title, event_date) DO UPDATE SET event_type=EXCLUDED.event_type,source_url=EXCLUDED.source_url,artwork_url=EXCLUDED.artwork_url,updated_at=NOW()`, values: [artist.id, album.collectionName, eventType, releaseDate, album.collectionViewUrl || null, artworkUrl || null] });
    }
    count += 1;
  }
  const latest = await db.query<{ artwork_url: string | null; source_url: string | null }>({ text: 'SELECT artwork_url, source_url FROM itunes_albums WHERE artist_id = $1 AND artwork_url IS NOT NULL ORDER BY release_date DESC NULLS LAST, updated_at DESC LIMIT 1', values: [artist.id] });
  if (latest.rows[0]) await db.query({ text: 'UPDATE artists SET latest_artwork_url = $1, latest_artwork_source_url = $2, latest_artwork_synced_at = NOW(), updated_at = NOW() WHERE id = $3', values: [latest.rows[0].artwork_url, latest.rows[0].source_url, artist.id] });
  return count;
}

async function syncYouTubeArtists(artists: Array<{ id: string; youtube_channel_id: string }>, apiKey: string) {
  const channelUrl = new URL('https://youtube.googleapis.com/youtube/v3/channels');
  channelUrl.searchParams.set('part', 'contentDetails');
  channelUrl.searchParams.set('id', artists.map((artist) => artist.youtube_channel_id).join(','));
  channelUrl.searchParams.set('key', apiKey);
  const channels = await (await fetch(channelUrl)).json() as { items?: YouTubeItem[] };
  const playlistByChannel = new Map<string, string>();
  for (const item of channels.items ?? []) {
    const channelId = typeof item.id === 'string' ? item.id : null;
    const playlistId = item.contentDetails?.relatedPlaylists?.uploads;
    if (channelId && playlistId) playlistByChannel.set(channelId, playlistId);
  }
  const artistByChannel = new Map(artists.map((artist) => [artist.youtube_channel_id, artist.id]));
  const videoSources: Array<{ item: YouTubeItem; channelId: string }> = [];
  for (const [channelId, playlistId] of playlistByChannel) {
    const playlistUrl = new URL('https://youtube.googleapis.com/youtube/v3/playlistItems');
    playlistUrl.searchParams.set('part', 'snippet,contentDetails');
    playlistUrl.searchParams.set('playlistId', playlistId);
    playlistUrl.searchParams.set('maxResults', '10');
    playlistUrl.searchParams.set('key', apiKey);
    const payload = await (await fetch(playlistUrl)).json() as { items?: YouTubeItem[] };
    for (const item of payload.items ?? []) videoSources.push({ item, channelId });
  }
  const ids = videoSources.map(({ item }) => item.snippet?.resourceId?.videoId ?? item.contentDetails?.videoId).filter(Boolean) as string[];
  if (!ids.length) return 0;
  let count = 0;
  for (let offset = 0; offset < ids.length; offset += 50) {
    const videoUrl = new URL('https://youtube.googleapis.com/youtube/v3/videos');
    videoUrl.searchParams.set('part', 'snippet,statistics');
    videoUrl.searchParams.set('id', ids.slice(offset, offset + 50).join(','));
    videoUrl.searchParams.set('key', apiKey);
    const payload = await (await fetch(videoUrl)).json() as { items?: YouTubeItem[] };
    for (const item of payload.items ?? []) {
      const videoId = typeof item.id === 'string' ? item.id : item.id?.videoId;
      if (!videoId || /ai\s*cover|fan\s*made|fanmade|reaction|fancam|dance\s*cover|sped\s*up|slowed/i.test(item.snippet?.title ?? '')) continue;
      const source = videoSources.find(({ item: candidate }) => (candidate.snippet?.resourceId?.videoId ?? candidate.contentDetails?.videoId) === videoId);
      const artistId = source ? artistByChannel.get(source.channelId) : null;
      await db.query({ text: `INSERT INTO youtube_videos (video_id, artist_id, title, channel_title, published_at, view_count, thumbnail_url, watch_url, synced_at, updated_at) VALUES ($1,$2,$3,$4,$5::timestamptz,$6,$7,$8,NOW(),NOW()) ON CONFLICT (video_id) DO UPDATE SET artist_id=EXCLUDED.artist_id,title=EXCLUDED.title,channel_title=EXCLUDED.channel_title,published_at=EXCLUDED.published_at,view_count=EXCLUDED.view_count,thumbnail_url=EXCLUDED.thumbnail_url,watch_url=EXCLUDED.watch_url,synced_at=NOW(),updated_at=NOW()`, values: [videoId, artistId || null, item.snippet?.title ?? 'Untitled video', item.snippet?.channelTitle ?? '', item.snippet?.publishedAt || null, Number(item.statistics?.viewCount ?? 0), item.snippet?.thumbnails?.high?.url ?? item.snippet?.thumbnails?.medium?.url ?? null, `https://www.youtube.com/watch?v=${videoId}`] });
      count += 1;
    }
  }
  return count;
}

export async function POST(request: Request) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const result = { kopis: 0, itunes: 0, youtube: 0, musicbrainz: 0, resolved: 0, unresolved: [] as string[], skipped: 0, errors: [] as string[] };
  const from = todayUtc();
  const to = dateAfter(from, 90);

  if (process.env.KOPIS_API_KEY) {
    try {
      const events = await fetchKopisEvents(from, to);
      for (const event of events) {
        await db.query({ text: `INSERT INTO kopis_events (kopis_id, title, event_kind, start_date, end_date, venue, city, poster_url, source_url, raw_payload, synced_at, updated_at) VALUES ($1,$2,$3,$4::date,$5::date,$6,$7,$8,$9,$10::jsonb,NOW(),NOW()) ON CONFLICT (kopis_id) DO UPDATE SET title=EXCLUDED.title,event_kind=EXCLUDED.event_kind,start_date=EXCLUDED.start_date,end_date=EXCLUDED.end_date,venue=EXCLUDED.venue,city=EXCLUDED.city,poster_url=EXCLUDED.poster_url,source_url=EXCLUDED.source_url,raw_payload=EXCLUDED.raw_payload,synced_at=NOW(),updated_at=NOW()`, values: [event.kopisId, event.title, event.eventKind, event.startDate, event.endDate, event.venue, event.city, event.posterUrl, event.sourceUrl, JSON.stringify(event.rawPayload)] });
        result.kopis += 1;
      }
    } catch (error) { result.errors.push(error instanceof Error ? `KOPIS: ${error.message}` : 'KOPIS sync failed.'); }
  } else result.skipped += 1;

  const artists = await db.query<{ id: string; name: string; musicbrainz_id: string | null; youtube_channel_id: string | null }>({ text: 'SELECT id, name, musicbrainz_id, youtube_channel_id FROM artists ORDER BY name ASC' });
  for (const artist of artists.rows) {
    try { result.itunes += await syncItunesArtist(artist); } catch (error) { result.errors.push(`${artist.name}: ${error instanceof Error ? error.message : 'iTunes sync failed.'}`); }
  }
  if (process.env.YOUTUBE_API_KEY) {
    try { result.youtube = await syncYouTubeArtists(artists.rows.filter((artist): artist is typeof artist & { youtube_channel_id: string } => Boolean(artist.youtube_channel_id)), process.env.YOUTUBE_API_KEY); } catch (error) { result.errors.push(`YouTube: ${error instanceof Error ? error.message : 'YouTube sync failed.'}`); }
  }
  for (const artist of artists.rows) {
    try {
      let musicBrainzId = artist.musicbrainz_id;
      if (!musicBrainzId) {
        musicBrainzId = await resolveMusicBrainzId(artist.name);
        await wait(1100);
        if (!musicBrainzId) {
          result.unresolved.push(artist.name);
          result.skipped += 1;
          continue;
        }
        await db.query({ text: 'UPDATE artists SET musicbrainz_id = $1, updated_at = NOW() WHERE id = $2', values: [musicBrainzId, artist.id] });
        result.resolved += 1;
      }
      const response = await fetchMusicBrainz(`https://musicbrainz.org/ws/2/artist/${musicBrainzId}?inc=release-groups&fmt=json`);
      if (!response.ok) throw new Error(`MusicBrainz returned ${response.status}.`);
      const payload = await response.json() as { 'release-groups'?: ReleaseGroup[] };
      for (const release of payload['release-groups'] ?? []) {
        const date = release['first-release-date'];
        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
        const type = release['primary-type'] === 'EP' ? 'EP release' : release['primary-type'] === 'Single' ? 'Single release' : release['primary-type'] === 'Album' ? 'Album release' : 'Release';
        const inserted = await db.query({ text: `INSERT INTO events (artist_id, title, event_type, event_date, source_timezone, timezone_mode, status, source_url, tone) VALUES ($1,$2,$3,$4::date,'UTC','date','confirmed',$5,'blue') ON CONFLICT (artist_id, title, event_date) DO NOTHING RETURNING id`, values: [artist.id, release.title, type, date, `https://musicbrainz.org/release-group/${release.id}`] });
        result.musicbrainz += inserted.rowCount ?? 0;
      }
      await wait(1100);
    } catch (error) { result.errors.push(`${artist.name}: ${error instanceof Error ? error.message : 'MusicBrainz sync failed.'}`); }
  }

  return NextResponse.json({ ...result, from, to, ok: result.errors.length === 0 }, { status: result.errors.length && !result.kopis && !result.musicbrainz ? 502 : 200 });
}
