import 'server-only';

type ItunesLookupResult = { artworkUrl?: string; sourceUrl?: string };

export async function lookupArtworkFromSource(sourceUrl?: string | null): Promise<ItunesLookupResult | null> {
  const match = sourceUrl?.match(/\/(\d+)(?:\?|$)/);
  if (!match) return null;
  try {
    const response = await fetch(`https://itunes.apple.com/lookup?id=${match[1]}&entity=album&limit=1`, { cache: 'no-store' });
    if (!response.ok) return null;
    const payload = await response.json() as { results?: Array<{ artworkUrl100?: string; collectionViewUrl?: string }> };
    const result = payload.results?.find((item) => item.artworkUrl100);
    return result ? { artworkUrl: result.artworkUrl100?.replace(/\/\d+x\d+(?:bb|-75)?\./, '/600x600bb.'), sourceUrl: result.collectionViewUrl } : null;
  } catch {
    return null;
  }
}
