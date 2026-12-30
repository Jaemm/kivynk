import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id || !/^\d+$/.test(id)) return NextResponse.json({ error: 'A valid iTunes id is required.' }, { status: 400 });
  try {
    const response = await fetch(`https://itunes.apple.com/lookup?id=${id}&entity=album&country=US`, { next: { revalidate: 86400 } });
    if (!response.ok) return NextResponse.json({ artworkUrl: null });
    const payload = await response.json() as { results?: Array<{ artworkUrl100?: string; collectionViewUrl?: string; copyright?: string }> };
    const result = payload.results?.find((item) => item.artworkUrl100);
    const artworkUrl = result?.artworkUrl100?.replace(/\/\d+x\d+(?:bb|-75)?\./, '/600x600bb.') ?? null;
    return NextResponse.json({ artworkUrl, sourceUrl: result?.collectionViewUrl ?? null, copyright: result?.copyright ?? null });
  } catch {
    return NextResponse.json({ artworkUrl: null });
  }
}
