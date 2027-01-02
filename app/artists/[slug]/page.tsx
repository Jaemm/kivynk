import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { artists, type ArtistSlug } from '../artist-data';
import { db } from '../../lib/db';
import { ArtistSchedule } from '../artist-schedule';
import { YouTubeVideos } from '../youtube-videos';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return Object.keys(artists).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const artist = artists[slug as ArtistSlug];
  if (!artist) return { title: 'Artist not found - Kivynk' };
  return { title: `${artist.name} comeback schedule - Kivynk`, description: `Track ${artist.name} releases, concerts, and upcoming K-pop schedule updates.`, keywords: [`${artist.name} comeback schedule`, 'K-pop release schedule'], alternates: { canonical: `/artists/${slug}` } };
}

type ArtistRow = { slug: string; name: string; genre: string; agency: string; color: string; latest_artwork_url: string | null; event_id: string | null; title: string | null; event_type: string | null; date: string | null; starts_at_utc: string | null; status: 'confirmed' | 'cancelled' | null; source_url: string | null; artwork_url: string | null };
type AlbumRow = { collection_id: string; title: string; release_date: string | null; album_type: string; source_url: string | null; artwork_url: string | null };

async function getArtist(slug: string) {
  try {
    const result = await db.query<ArtistRow>({ text: `SELECT artists.slug, artists.name, artists.genre, artists.agency, artists.color_gradient AS color, artists.latest_artwork_url, events.id AS event_id, events.title, events.event_type, events.event_date::text AS date, events.starts_at_utc::text, events.status, events.source_url, events.artwork_url FROM artists LEFT JOIN events ON events.artist_id = artists.id WHERE artists.slug = $1 ORDER BY events.event_date DESC NULLS LAST`, values: [slug] });
    if (!result.rows.length) return null;
    const first = result.rows[0];
    const albums = await db.query<AlbumRow>({ text: `SELECT collection_id, title, release_date::text, album_type, source_url, artwork_url FROM itunes_albums WHERE artist_id = (SELECT id FROM artists WHERE slug = $1) ORDER BY release_date DESC NULLS LAST, updated_at DESC`, values: [slug] });
    const albumArtworkByEvent = new Map(albums.rows.map((album) => [`${album.title}|${album.release_date}`, album.artwork_url]));
    return {
      name: first.name,
      genre: first.genre,
      agency: first.agency,
      color: first.color,
      artworkUrl: first.latest_artwork_url,
      albums: albums.rows,
      events: result.rows.filter((row) => row.event_id && row.title && row.event_type && row.date).map((row) => ({ id: row.event_id as string, title: row.title as string, type: row.event_type as string, date: row.date as string, startsAtUtc: row.starts_at_utc, status: row.status === 'cancelled' ? 'cancelled' as const : 'confirmed' as const, artworkUrl: row.artwork_url ?? albumArtworkByEvent.get(`${row.title}|${row.date}`) ?? first.latest_artwork_url, sourceUrl: row.source_url })),
    };
  } catch {
    const fallback = artists[slug as ArtistSlug];
    return fallback ? { name: fallback.name, genre: fallback.genre, agency: 'Other', color: fallback.color, artworkUrl: undefined, albums: [], events: fallback.events.map((event) => ({ id: event.date, title: event.title, type: event.type, date: event.date, startsAtUtc: null, status: 'confirmed' as const, sourceUrl: null })) } : null;
  }
}

export default async function ArtistPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const artist = await getArtist(slug);
  if (!artist) notFound();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const structuredData = { '@context': 'https://schema.org', '@type': 'MusicGroup', name: artist.name, genre: artist.genre, url: `${siteUrl}/artists/${slug}`, event: artist.events.map((event) => ({ '@type': 'MusicEvent', name: `${artist.name} - ${event.title}`, startDate: event.date, performer: { '@type': 'MusicGroup', name: artist.name }, eventStatus: event.status === 'cancelled' ? 'https://schema.org/EventCancelled' : 'https://schema.org/EventScheduled' })) };

  return <main className="artist-detail-page min-h-screen py-12"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} /><div className="artist-detail-wrap wrap"><Link href="/" className="text-sm font-bold text-default-500">Back to calendar</Link><section className="artist-detail-card mt-8 overflow-hidden rounded-[28px] border border-black/5 bg-white shadow-sm"><div className={`artist-detail-hero relative flex min-h-72 items-end overflow-hidden bg-gradient-to-br ${artist.color} p-8 text-white`}>{artist.artworkUrl && <img className="absolute inset-0 h-full w-full object-cover" src={artist.artworkUrl} alt={`${artist.name} latest album artwork`} />}<div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" /><div className="artist-detail-hero-content relative z-10"><h1 className="text-6xl font-black tracking-tighter">{artist.name}</h1><div className="mt-3 flex items-center gap-2"><p className="text-sm font-semibold opacity-80">{artist.genre}</p><span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-black uppercase tracking-wider">{artist.agency}</span></div></div></div><div className="artist-detail-body p-8"><section className="mb-10"><div className="mb-4 flex items-end justify-between"><h2 className="section-title text-3xl">Albums</h2><span className="text-xs font-bold text-default-500">{artist.albums.length}</span></div>{artist.albums.length ? <div className="artist-albums-row flex gap-4 overflow-x-auto pb-2">{artist.albums.map((album) => <article className="artist-album-card w-40 shrink-0" key={album.collection_id}>{album.artwork_url ? <img className="h-40 w-40 rounded-2xl object-cover" src={album.artwork_url} alt={`${artist.name} ${album.title} album artwork`} /> : <div className={`flex h-40 w-40 items-center justify-center rounded-2xl bg-gradient-to-br ${artist.color} p-3 text-center text-sm font-black text-white`}>{album.title}</div>}<h3 className="mt-2 truncate text-sm font-black" title={album.title}>{album.title}</h3><p className="mt-1 truncate text-xs text-default-500">{album.album_type}{album.release_date ? ` · ${album.release_date}` : ''}</p></article>)}</div> : <p className="text-sm text-default-500">No album artwork available yet.</p>}</section><div className="artist-detail-heading mb-8 flex items-end justify-between"><h2 className="section-title text-3xl">Latest schedule</h2><Link href="/#calendar" className="text-sm font-bold text-primary">Open calendar</Link></div><ArtistSchedule events={artist.events} /><YouTubeVideos artist={artist.name} /></div></section></div></main>;
}
