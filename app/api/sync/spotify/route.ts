import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

let tokenCache: { value: string; expiresAt: number } | null = null;

async function getSpotifyToken() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30_000) return tokenCache.value;
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const response = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { Authorization: `Basic ${credentials}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials' });
  if (!response.ok) throw new Error(`Spotify token request failed: ${response.status}`);
  const payload = await response.json() as { access_token: string; expires_in: number };
  tokenCache = { value: payload.access_token, expiresAt: Date.now() + payload.expires_in * 1000 };
  return tokenCache.value;
}

export async function GET(request: NextRequest) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const query = request.nextUrl.searchParams.get('q')?.trim();
  const artistId = request.nextUrl.searchParams.get('artistId')?.trim();
  if (!query && !artistId) return NextResponse.json({ error: 'q or artistId is required.' }, { status: 400 });
  try {
    const token = await getSpotifyToken();
    if (!token) return NextResponse.json({ error: 'Spotify integration is not configured.' }, { status: 503 });
    const endpoint = artistId ? `https://api.spotify.com/v1/artists/${encodeURIComponent(artistId)}/albums?include_groups=album,single,compilation&market=US&limit=50` : `https://api.spotify.com/v1/search?q=${encodeURIComponent(query as string)}&type=artist&market=US&limit=5`;
    const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${token}` }, next: { revalidate: 3600 } });
    if (!response.ok) return NextResponse.json({ error: `Spotify returned ${response.status}.` }, { status: 502 });
    const payload = await response.json();
    if (artistId) return NextResponse.json({ data: payload.items.map((album: { id: string; name: string; release_date: string; release_date_precision: string; album_type: string; external_urls?: { spotify?: string } }) => ({ id: album.id, title: album.name, date: album.release_date, datePrecision: album.release_date_precision, type: album.album_type, sourceUrl: album.external_urls?.spotify })) });
    return NextResponse.json({ data: payload.artists?.items ?? [] });
  } catch { return NextResponse.json({ error: 'Unable to reach Spotify.' }, { status: 502 }); }
}
