'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Chip, Input } from '@heroui/react';
import { artists } from './artist-data';

const genres = ['All', ...Array.from(new Set(Object.values(artists).map((artist) => artist.genre)))];

export function ArtistDirectory() {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const filteredArtists = useMemo(() => Object.entries(artists).filter(([, artist]) => {
    const matchesQuery = artist.name.toLowerCase().includes(query.toLowerCase());
    const matchesGenre = genre === 'All' || artist.genre === genre;
    return matchesQuery && matchesGenre;
  }), [genre, query]);

  return <>
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Input aria-label="Search artists" className="max-w-sm" placeholder="Search artists" value={query} onChange={(event) => setQuery(event.target.value)} />
      <div className="flex flex-wrap gap-2">{genres.map((item) => <button key={item} type="button" onClick={() => setGenre(item)}><Chip color={genre === item ? 'accent' : 'default'} variant={genre === item ? 'primary' : 'soft'}>{item}</Chip></button>)}</div>
    </div>
    <p className="mb-4 text-xs text-default-500">Showing {filteredArtists.length} artist{filteredArtists.length === 1 ? '' : 's'}</p>
    {filteredArtists.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filteredArtists.map(([slug, artist]) => <Link href={`/artists/${slug}`} className="group overflow-hidden rounded-[24px] border border-black/5 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg" key={slug}><div className={`flex h-44 items-end bg-gradient-to-br ${artist.color} p-6 text-white`}><h2 className="text-3xl font-black tracking-tighter">{artist.name}</h2></div><div className="flex items-center justify-between p-5"><div><p className="text-xs font-bold uppercase tracking-widest text-primary">{artist.genre}</p><p className="mt-2 text-sm text-default-500">{artist.events.length} upcoming event{artist.events.length === 1 ? '' : 's'}</p></div><span className="text-lg text-default-400 transition group-hover:translate-x-1">-&gt;</span></div></Link>)}</div> : <div className="apple-card p-12 text-center"><p className="font-semibold">No artists found</p><p className="mt-1 text-sm text-default-500">Try a different search or genre.</p></div>}
  </>;
}
