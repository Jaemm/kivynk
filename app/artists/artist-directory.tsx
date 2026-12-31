'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Chip, Input } from '@heroui/react';
import { useLanguage } from '../components/language-provider';

export type DirectoryArtist = { slug: string; name: string; genre: string; agency: string; color: string; eventCount: number; artworkUrl?: string };

export function ArtistDirectory({ initialArtists }: { initialArtists: DirectoryArtist[] }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [agency, setAgency] = useState('All');
  const genres = ['All', ...Array.from(new Set(initialArtists.map((artist) => artist.genre)))];
  const agencies = ['All', 'YG', 'JYP', 'SM', 'Other'];
  const filteredArtists = useMemo(() => initialArtists.filter((artist) => {
    const matchesQuery = artist.name.toLowerCase().includes(query.toLowerCase());
    const matchesGenre = genre === 'All' || artist.genre === genre;
    const matchesAgency = agency === 'All' || artist.agency === agency;
    return matchesQuery && matchesGenre && matchesAgency;
  }), [agency, genre, initialArtists, query]);

  return <>
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Input aria-label={t('searchArtists')} className="max-w-sm" placeholder={t('searchArtists')} value={query} onChange={(event) => setQuery(event.target.value)} />
      <div className="flex flex-wrap gap-2"><span className="mr-1 self-center text-[10px] font-black uppercase tracking-wider text-default-400">{t('genre')}</span>{genres.map((item) => <button key={item} type="button" onClick={() => setGenre(item)}><Chip color={genre === item ? 'accent' : 'default'} variant={genre === item ? 'primary' : 'soft'}>{item === 'All' ? t('all') : item}</Chip></button>)}<span className="mx-1 self-center text-default-300">|</span><span className="self-center text-[10px] font-black uppercase tracking-wider text-default-400">{t('agency')}</span>{agencies.map((item) => <button key={item} type="button" onClick={() => setAgency(item)}><Chip color={agency === item ? 'accent' : 'default'} variant={agency === item ? 'primary' : 'soft'}>{item === 'All' ? t('all') : item}</Chip></button>)}</div>
    </div>
    <p className="mb-4 text-xs text-default-500">{t('showing')} {filteredArtists.length} {t('artist')}{filteredArtists.length === 1 ? '' : 's'}</p>
    {filteredArtists.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filteredArtists.map((artist) => <Link href={`/artists/${artist.slug}`} className="group overflow-hidden rounded-[24px] border border-black/5 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg" key={artist.slug}><div className={`relative flex h-44 items-end overflow-hidden bg-gradient-to-br ${artist.color} p-6 text-white`}>{artist.artworkUrl && <img className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" src={artist.artworkUrl} alt={`${artist.name} latest album artwork`} />}<div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" /><h2 className="relative z-10 text-3xl font-black tracking-tighter">{artist.name}</h2></div><div className="flex items-center justify-between p-5"><div><div className="flex items-center gap-2"><p className="text-xs font-bold uppercase tracking-widest text-primary">{artist.genre}</p><span className="rounded-full bg-primary-100 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-primary">{artist.agency}</span></div><p className="mt-2 text-sm text-default-500">{artist.eventCount} {t('upcomingEvents')}</p></div><span className="text-lg text-default-400 transition group-hover:translate-x-1">-&gt;</span></div></Link>)}</div> : <div className="apple-card p-12 text-center"><p className="font-semibold">{t('noArtistsFound')}</p><p className="mt-1 text-sm text-default-500">{t('tryDifferentSearch')}</p></div>}
  </>;
}
