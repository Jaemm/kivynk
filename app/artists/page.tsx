import type { Metadata } from 'next';
import Link from 'next/link';
import { ArtistDirectory } from './artist-directory';

export const metadata: Metadata = { title: 'K-pop artists · COMEBACK NOTE', description: 'Browse K-pop artists and discover their upcoming releases, concerts, and comeback schedules.' };

export default function ArtistsPage() {
  return <main className="min-h-screen py-12"><div className="wrap"><Link href="/" className="text-sm font-bold text-default-500">Back to calendar</Link><div className="mb-10 mt-10"><p className="eyebrow">ARTIST DIRECTORY</p><h1 className="section-title">Follow your favorites</h1><p className="mt-3 max-w-xl text-default-500">Explore K-pop artists and keep track of their latest releases, albums, and live events.</p></div><ArtistDirectory /></div></main>;
}
