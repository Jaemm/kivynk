'use client';

import { useMemo, useState } from 'react';
import { Input } from '@heroui/react';
import { TimezoneComparison } from '../components/timezone-comparison';
import { useLanguage } from '../components/language-provider';

type ScheduleEvent = { id: string; title: string; type: string; date: string; startsAtUtc?: string | null; status: 'confirmed' | 'tentative' | 'cancelled'; sourceUrl?: string | null };

export function ArtistSchedule({ events }: { events: ScheduleEvent[] }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState<'latest' | 'oldest'>('latest');
  const types = ['All', ...Array.from(new Set(events.map((event) => event.type)))];
  const statuses = ['All', 'confirmed', 'tentative', 'cancelled'];
  const filteredEvents = useMemo(() => [...events].filter((event) => {
    const matchesQuery = `${event.title} ${event.type}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (type === 'All' || event.type === type) && (status === 'All' || event.status === status);
  }).sort((a, b) => sort === 'latest' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)), [events, query, sort, status, type]);

  return <>
    <div className="mb-6 grid gap-3 rounded-2xl bg-[#f5f5f7] p-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center">
      <Input aria-label="Search schedule" placeholder={t('searchAlbumsEvents')} value={query} onChange={(event) => setQuery(event.target.value)} />
      <select aria-label="Filter by type" className="h-10 rounded-xl border border-divider bg-white px-3 text-sm" value={type} onChange={(event) => setType(event.target.value)}>{types.map((item) => <option key={item}>{item === 'All' ? t('all') : item}</option>)}</select>
      <select aria-label="Filter by status" className="h-10 rounded-xl border border-divider bg-white px-3 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}>{statuses.map((item) => <option key={item}>{item === 'All' ? t('all') : item}</option>)}</select>
      <select aria-label="Sort schedule" className="h-10 rounded-xl border border-divider bg-white px-3 text-sm" value={sort} onChange={(event) => setSort(event.target.value as 'latest' | 'oldest')}><option value="latest">{t('latestFirst')}</option><option value="oldest">{t('oldestFirst')}</option></select>
    </div>
    <p className="mb-4 text-xs text-default-500">{t('showing')} {filteredEvents.length} / {events.length} {t('schedules')}</p>
    <div className="grid gap-4 sm:grid-cols-2">{filteredEvents.map((event) => <article className="rounded-2xl border border-black/5 bg-[#f5f5f7] p-5" key={event.id}><div className="flex items-center justify-between gap-3"><p className="text-xs font-bold tracking-widest text-primary">{event.date}</p><span className="text-[10px] font-bold uppercase tracking-wider text-default-400">{event.status}</span></div><h3 className="mt-3 text-2xl font-black tracking-tight">{event.title}</h3><p className="mt-1 text-sm text-default-500">{event.type}</p><TimezoneComparison date={event.date} startsAtUtc={event.startsAtUtc} />{event.sourceUrl && <a className="mt-4 inline-block text-xs font-bold text-primary" href={event.sourceUrl} target="_blank" rel="noreferrer">{t('officialSource')} -&gt;</a>}</article>)}{!filteredEvents.length && <p className="text-sm text-default-500">{t('noMatchingSchedules')}</p>}</div>
  </>;
}
