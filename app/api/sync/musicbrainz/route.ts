import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

type MusicBrainzReleaseGroup = {
  id: string;
  title: string;
  'first-release-date'?: string;
  'primary-type'?: string;
};

type MusicBrainzResponse = { 'release-groups'?: MusicBrainzReleaseGroup[] };
type MusicBrainzArtistSearchResponse = { artists?: Array<{ id: string; name: string; disambiguation?: string; country?: string }> };

const toEventType = (type?: string) => type === 'EP' ? 'EP release' : type === 'Single' ? 'Single release' : type === 'Album' ? 'Album release' : 'Release';

export async function GET(request: NextRequest) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const query = request.nextUrl.searchParams.get('q')?.trim();
  if (!query) return NextResponse.json({ error: 'q is required.' }, { status: 400 });
  try {
    const response = await fetch(`https://musicbrainz.org/ws/2/artist?query=${encodeURIComponent(`artist:${query}`)}&fmt=json&limit=5`, { headers: { Accept: 'application/json', 'User-Agent': process.env.MUSICBRAINZ_USER_AGENT ?? 'ComebackNote/1.0 (local development)' }, next: { revalidate: 86400 } });
    if (!response.ok) return NextResponse.json({ error: `MusicBrainz returned ${response.status}.` }, { status: 502 });
    const payload = await response.json() as MusicBrainzArtistSearchResponse;
    return NextResponse.json({ data: payload.artists ?? [] });
  } catch { return NextResponse.json({ error: 'Unable to search MusicBrainz.' }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const body = await request.json() as { artistSlug?: string; commit?: boolean };
    if (!body.artistSlug) return NextResponse.json({ error: 'artistSlug is required.' }, { status: 400 });

    const artist = await db.query<{ id: string; name: string; musicbrainz_id: string | null }>({
      text: 'SELECT id, name, musicbrainz_id FROM artists WHERE slug = $1',
      values: [body.artistSlug],
    });
    if (!artist.rowCount) return NextResponse.json({ error: 'Artist not found.' }, { status: 404 });
    if (!artist.rows[0].musicbrainz_id) return NextResponse.json({ error: 'Artist has no MusicBrainz ID.' }, { status: 422 });

    const response = await fetch(`https://musicbrainz.org/ws/2/artist/${artist.rows[0].musicbrainz_id}?inc=release-groups&fmt=json`, {
      headers: { Accept: 'application/json', 'User-Agent': process.env.MUSICBRAINZ_USER_AGENT ?? 'ComebackNote/1.0 (local development)' },
      next: { revalidate: 86400 },
    });
    if (!response.ok) return NextResponse.json({ error: `MusicBrainz returned ${response.status}.` }, { status: 502 });

    const payload = await response.json() as MusicBrainzResponse;
    const releases = (payload['release-groups'] ?? [])
      .filter((release) => release['first-release-date'] && /^\d{4}-\d{2}-\d{2}$/.test(release['first-release-date']))
      .map((release) => ({ title: release.title, date: release['first-release-date'] as string, type: toEventType(release['primary-type']), sourceUrl: `https://musicbrainz.org/release-group/${release.id}` }));

    if (!body.commit) return NextResponse.json({ data: releases, committed: false });
    for (const release of releases) {
      await db.query({ text: `INSERT INTO events (artist_id, title, event_type, event_date, source_timezone, timezone_mode, status, source_url, tone) VALUES ($1, $2, $3, $4::date, 'UTC', 'date', 'confirmed', $5, 'blue') ON CONFLICT (artist_id, title, event_date) DO NOTHING`, values: [artist.rows[0].id, release.title, release.type, release.date, release.sourceUrl] });
    }
    return NextResponse.json({ data: releases, committed: true });
  } catch {
    return NextResponse.json({ error: 'Unable to sync MusicBrainz releases.' }, { status: 500 });
  }
}
