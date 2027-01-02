'use client';

import { useMemo, useState } from 'react';
import { Input } from '@heroui/react';
import { useLanguage } from '../components/language-provider';

type ScheduleEvent = { id: string; title: string; type: string; date: string; status: 'confirmed' | 'cancelled'; artworkUrl?: string | null; sourceUrl?: string | null };

function SourceLink({ sourceUrl, label }: { sourceUrl: string; label: string }) {
  const isAppleMusic = sourceUrl.includes('music.apple.com');
  return <a className={`mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold ${isAppleMusic ? 'rounded-md bg-[#8d8d93] px-2.5 py-1 text-white' : 'text-primary'}`} href={sourceUrl} target="_blank" rel="noreferrer" aria-label={isAppleMusic ? 'Open in Apple Music' : label}>
    {isAppleMusic && <span className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] bg-white/20 text-[11px] leading-none text-white" aria-hidden="true">♪</span>}
    <span>{isAppleMusic ? 'Apple Music' : label}</span>
    {!isAppleMusic && <span aria-hidden="true">-&gt;</span>}
  </a>;
}

export function ArtistSchedule({ events }: { events: ScheduleEvent[] }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [sort, setSort] = useState<'latest' | 'oldest'>('latest');
  const types = ['All', ...Array.from(new Set(events.map((event) => event.type)))];
  const filteredEvents = useMemo(() => [...events].filter((event) => {
    const matchesQuery = `${event.title} ${event.type}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (type === 'All' || event.type === type);
  }).sort((a, b) => sort === 'latest' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)), [events, query, sort, type]);

  return <>
    <div className="artist-schedule-filters mb-6 grid gap-3 rounded-2xl bg-[#f5f5f7] p-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center">
      <Input aria-label="Search schedule" placeholder={t('searchAlbumsEvents')} value={query} onChange={(event) => setQuery(event.target.value)} />
      <select aria-label="Filter by type" className="artist-schedule-select h-10 rounded-xl border border-divider bg-white px-3 text-sm" value={type} onChange={(event) => setType(event.target.value)}>{types.map((item) => <option key={item}>{item === 'All' ? t('all') : item}</option>)}</select>
      <select aria-label="Sort schedule" className="artist-schedule-select h-10 rounded-xl border border-divider bg-white px-3 text-sm" value={sort} onChange={(event) => setSort(event.target.value as 'latest' | 'oldest')}><option value="latest">{t('latestFirst')}</option><option value="oldest">{t('oldestFirst')}</option></select>
    </div>
    <p className="mb-4 text-xs text-default-500">{t('showing')} {filteredEvents.length} / {events.length} {t('schedules')}</p>
    <div className="grid gap-2">{filteredEvents.map((event) => <article className="artist-release-card flex min-w-0 items-center gap-3 rounded-xl border border-black/5 bg-[#f5f5f7] p-3" key={event.id}>{event.artworkUrl && <img className="artist-release-artwork h-14 w-14 shrink-0 rounded-lg object-cover" src={event.artworkUrl} alt={`${event.title} album artwork`} /> }<div className="min-w-0 flex-1"><div className="flex items-center gap-3"><p className="shrink-0 text-[11px] font-bold tracking-wider text-primary">{event.date}</p></div><div className="mt-1 flex min-w-0 items-baseline gap-2"><h3 className="min-w-0 truncate text-base font-black tracking-tight">{event.title}</h3><p className="shrink-0 text-xs text-default-500">{event.type}</p></div>{event.sourceUrl && <SourceLink sourceUrl={event.sourceUrl} label={t('officialSource')} />}</div></article>)}{!filteredEvents.length && <p className="text-sm text-default-500">{t('noMatchingSchedules')}</p>}</div>
  </>;
}
