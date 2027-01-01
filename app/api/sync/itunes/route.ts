import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type ItunesResult = { collectionId?: number; artistId?: number; collectionName?: string; artistName: string; releaseDate?: string; collectionType?: string; trackCount?: number; collectionViewUrl?: string; artistViewUrl?: string; artworkUrl100?: string; copyright?: string; primaryGenreName?: string };

function inferAgency(copyright?: string) {
  const value = copyright?.toLowerCase() ?? '';
  if (value.includes('sm entertainment')) return 'SM';
  if (value.includes('jyp entertainment')) return 'JYP';
  if (value.includes('yg entertainment')) return 'YG';
  return undefined;
}

export async function GET(request: NextRequest) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const query = request.nextUrl.searchParams.get('q')?.trim();
  const entity = request.nextUrl.searchParams.get('entity') === 'artist' ? 'musicArtist' : 'album';
  if (!query) return NextResponse.json({ error: 'q is required.' }, { status: 400 });
  try {
    const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=${entity}&country=US&limit=25`;
    const response = await fetch(endpoint, { headers: { Accept: 'application/json' }, next: { revalidate: 3600 } });
    if (!response.ok) return NextResponse.json({ error: `iTunes returned ${response.status}.` }, { status: 502 });
    const payload = await response.json() as { results?: ItunesResult[] };
    if (entity === 'musicArtist') return NextResponse.json({ data: (payload.results ?? []).map((item) => ({ id: String(item.artistId), name: item.artistName, genre: item.primaryGenreName ?? 'K-Pop', sourceUrl: item.artistViewUrl })) });
    return NextResponse.json({ data: (payload.results ?? []).map((item) => ({ id: String(item.collectionId), title: item.collectionName, artist: item.artistName, date: item.releaseDate?.slice(0, 10), type: item.collectionType === 'Album' && item.trackCount === 1 ? 'Single' : item.collectionType ?? 'Album', sourceUrl: item.collectionViewUrl, artworkUrl: item.artworkUrl100, copyright: item.copyright, agency: inferAgency(item.copyright) })) });
  } catch { return NextResponse.json({ error: 'Unable to reach iTunes Search.' }, { status: 502 }); }
}
