import type { Metadata } from 'next';
import { ArtistDirectory, type DirectoryArtist } from './artist-directory';
import { artists } from './artist-data';
import { db } from '../lib/db';
import { ArtistsPageHeader } from './artists-page-header';
import { PublicHeader } from '../components/public-header';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'K-pop artists - Kivynk', description: 'Browse K-pop artists and discover their upcoming releases, concerts, and comeback schedules.', keywords: ['aespa comeback schedule', 'K-pop release schedule'] };

async function getArtists(): Promise<DirectoryArtist[]> {
  try {
    const result = await db.query<{ slug: string; name: string; genre: string; agency: string; color: string; event_count: number; latest_artwork_url?: string }>({
      text: 'SELECT artists.slug, artists.name, artists.genre, artists.agency, artists.color_gradient AS color, COUNT(events.id)::int AS event_count, artists.latest_artwork_url FROM artists LEFT JOIN events ON events.artist_id = artists.id GROUP BY artists.id ORDER BY artists.name ASC',
    });
    return result.rows.map((artist) => ({ slug: artist.slug, name: artist.name, genre: artist.genre, agency: artist.agency, color: artist.color, eventCount: artist.event_count, artworkUrl: artist.latest_artwork_url }));
  } catch {
    return Object.entries(artists).map(([slug, artist]) => ({ slug, name: artist.name, genre: artist.genre, agency: 'Other', color: artist.color, eventCount: artist.events.length }));
  }
}

export default async function ArtistsPage() {
  const artistList = await getArtists();
  return <main className="min-h-screen pb-12"><PublicHeader /><div className="wrap"><ArtistsPageHeader /><ArtistDirectory initialArtists={artistList} /></div></main>;
}
