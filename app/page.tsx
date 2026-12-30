'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button, Card, Chip, Input } from '@heroui/react';
import type { ReleaseEvent } from './lib/domain';
import { CurrentTime } from './components/current-time';
import { LanguageSwitcher } from './components/language-switcher';
import { useLanguage } from './components/language-provider';
import type { TranslationKey } from './lib/i18n';

const fallbackEvents: ReleaseEvent[] = [
  { date: '2025-03-03', artist: 'NMIXX', title: 'Fe3O4: FORWARD', type: 'Album release', genre: 'Girl group', tone: 'green' },
  { date: '2025-03-07', artist: 'BOYNEXTDOOR', title: 'I LOVE YOU Today', type: 'Single release', genre: 'Boy group', tone: 'blue' },
  { date: '2025-03-19', artist: 'IVE', title: 'AFTERGLOW', type: 'EP release', genre: 'Girl group', tone: 'purple' },
];
const chart = [['IVE', 'REBEL HEART', '+2'], ['G-DRAGON', 'HOME SWEET HOME', '—'], ['aespa', 'Whiplash', '+1'], ['DAY6', 'HAPPY', '-1'], ['RIIZE', 'Love 119', '+3']];
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export default function Home() {
  const { t: baseT, months } = useLanguage();
  const [viewDate, setViewDate] = useState(() => new Date());
  const [events, setEvents] = useState<ReleaseEvent[]>([]);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [agency, setAgency] = useState('All');
  const [tracked, setTracked] = useState<string[]>([]);
  const [trackedOnly, setTrackedOnly] = useState(false);
  const [selected, setSelected] = useState<ReleaseEvent | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem('comeback-note-tracked');
    if (saved) setTracked(JSON.parse(saved));
    fetch('/api/events').then((response) => response.ok ? response.json() : Promise.reject()).then((payload: { data: Array<Record<string, string>> }) => {
      if (payload.data) setEvents(payload.data.map((event) => ({ date: event.date, artist: event.artist, title: event.title, type: event.type, genre: event.genre, agency: event.agency, tone: event.tone, sourceTimezone: event.source_timezone, sourceUrl: event.source_url })));
    }).catch(() => setEvents(fallbackEvents));
  }, []);
  useEffect(() => { window.localStorage.setItem('comeback-note-tracked', JSON.stringify(tracked)); }, [tracked]);

  const todayDate = dateKey(new Date());
  const month = viewDate.getMonth();
  const year = viewDate.getFullYear();
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthEvents = events.filter((event) => event.date.startsWith(monthKey));
  const todayEvents = events.filter((event) => event.date === todayDate);
  const futureEvents = events.filter((event) => event.date >= todayDate).sort((a, b) => a.date.localeCompare(b.date));
  const recentEvents = events.filter((event) => event.date < todayDate).sort((a, b) => b.date.localeCompare(a.date));
  const upcoming = futureEvents.length ? futureEvents : recentEvents;
  const heroEvent = upcoming[0];
  const t = (key: TranslationKey) => key === 'upNext' && !futureEvents.length ? 'LATEST RELEASES' : baseT(key);
  const genres = ['All', ...new Set(events.map((event) => event.genre))];
  const agencies = ['All', 'YG', 'JYP', 'SM', 'Other'];
  const filtered = useMemo(() => events.filter((event) => (!query || `${event.artist} ${event.title}`.toLowerCase().includes(query.toLowerCase())) && (genre === 'All' || event.genre === genre) && (agency === 'All' || event.agency === agency) && (!trackedOnly || tracked.includes(event.artist))), [events, query, genre, agency, trackedOnly, tracked]);
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + days }, (_, index) => index < firstDay ? null : index - firstDay + 1);
  const goCalendar = () => document.querySelector('#calendar')?.scrollIntoView({ behavior: 'smooth' });
  const toggleTracked = (artist: string) => setTracked((current) => current.includes(artist) ? current.filter((item) => item !== artist) : [...current, artist]);

  return <>
    <nav className="apple-glass sticky top-0 z-20"><div className="wrap flex h-16 items-center justify-between"><a href="#top" className="flex items-center gap-2 text-xs font-black tracking-[.15em]"><span className="text-xl tracking-tighter">C<span className="text-primary">/</span>N</span> COMEBACK NOTE</a><div className="hidden gap-8 sm:flex"><Link href="/schedule" className="text-sm font-semibold">{t('releaseCalendar')}</Link><a href="#chart" className="text-sm font-semibold text-default-500">{t('charts')}</a><Link href="/artists" className="text-sm font-semibold text-default-500">{t('directory')}</Link></div><div className="flex items-center gap-2"><CurrentTime /><LanguageSwitcher /><Button className="bg-primary text-white" size="sm" onPress={() => { setViewDate(new Date()); goCalendar(); }}>{t('todaySchedule')}</Button></div></div></nav>
    <main id="top"><section className="wrap grid min-h-[500px] items-center gap-12 py-20 lg:grid-cols-[1fr_420px]"><div><h1 className="hero-title">{t('neverMiss')}<br /><em>{t('theMoment')}</em></h1><p className="hero-copy mt-6">{t('heroCopy')}<br />{t('heroCopy2')}</p><Button className="mt-8 bg-primary font-bold text-white" size="lg" onPress={goCalendar}>{t('exploreMonth')}</Button></div><Card className="apple-card rotate-2"><Card.Content className="p-5"><div className="flex justify-between text-[10px] font-bold tracking-widest text-default-500"><span>{t('upNext')}</span><span>{todayDate}</span></div>{heroEvent ? <><div className="mt-4 flex h-56 items-end rounded-2xl bg-gradient-to-br from-primary-300 via-primary-500 to-danger-300 p-5 text-5xl font-black tracking-tighter text-white">{heroEvent.artist}</div><div className="flex items-center justify-between py-5"><div><strong className="block text-2xl tracking-tighter">{heroEvent.artist}</strong><span className="text-xs text-default-500">{heroEvent.title}</span></div><Chip color="success" variant="soft">{heroEvent.type}</Chip></div><div className="flex justify-between border-t border-divider pt-4 text-[10px] font-bold tracking-widest text-default-500"><span>{heroEvent.date}</span><span>{t('releaseDetail')}</span></div></> : <div className="mt-4 grid h-64 place-items-center rounded-2xl bg-default-100 text-default-500">{t('noUpcoming')}</div>}</Card.Content></Card></section>
    <section className="bg-primary-100"><div className="wrap grid grid-cols-2 gap-6 py-8 md:grid-cols-4"><Stat value={String(monthEvents.length).padStart(2, '0')} label={t('releasesThisMonth')} /><Stat value={String(todayEvents.length).padStart(2, '0')} label={t('eventsToday')} /><Stat value={String(tracked.length).padStart(2, '0')} label={t('trackedArtists')} /></div></section>
    <section className="wrap py-20" id="calendar"><div className="mb-7 flex items-end justify-between"><h2 className="section-title">{t('comebackCalendar')}</h2><div className="flex items-center gap-3"><Button className="h-9 min-w-9 rounded-full" onPress={() => setViewDate(new Date(year, month - 1, 1))}>←</Button><strong className="w-32 text-center text-sm">{months[month]} {year}</strong><Button className="h-9 min-w-9 rounded-full" onPress={() => setViewDate(new Date(year, month + 1, 1))}>→</Button></div></div><div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center"><Input aria-label={t('searchArtistsAlbums')} className="max-w-xs" placeholder={t('searchArtistsAlbums')} value={query} onChange={(event) => setQuery(event.target.value)} /><div className="flex flex-wrap gap-2"><span className="self-center text-[10px] font-black uppercase tracking-wider text-default-400">{t('genre')}</span>{genres.map((item) => <button key={item} type="button" onClick={() => setGenre(item)}><Chip color={genre === item ? 'accent' : 'default'} variant={genre === item ? 'primary' : 'soft'}>{item === 'All' ? t('all') : item}</Chip></button>)}<span className="mx-1 self-center text-default-300">|</span><span className="self-center text-[10px] font-black uppercase tracking-wider text-default-400">{t('agency')}</span>{agencies.map((item) => <button key={item} type="button" onClick={() => setAgency(item)}><Chip color={agency === item ? 'accent' : 'default'} variant={agency === item ? 'primary' : 'soft'}>{item === 'All' ? t('all') : item}</Chip></button>)}<button type="button" onClick={() => setTrackedOnly((value) => !value)}><Chip color={trackedOnly ? 'success' : 'default'} variant={trackedOnly ? 'primary' : 'soft'}>{t('trackedOnly')}</Chip></button></div></div><div className="mb-3 text-xs text-default-500">{t('showing')} {filtered.length} {t('events')}</div><Card className="apple-card overflow-hidden"><div className="grid grid-cols-7 border-b border-divider px-3 py-3 text-[10px] font-bold tracking-widest text-default-400"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div><div className="calendar-grid">{cells.map((day, index) => { const date = day ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : ''; return <div className="calendar-cell" key={`${date}-${index}`}>{day && <span className={`text-xs font-bold ${date === todayDate ? 'inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white' : 'text-default-400'}`}>{day}</span>}{filtered.filter((event) => event.date === date).map((event) => <button className={`event-card ${event.tone}`} key={`${event.artist}-${event.date}`} onClick={() => setSelected(event)}><strong>{event.artist}</strong><span>{event.type}</span></button>)}</div>; })}</div></Card></section>
    <section className="wrap grid gap-12 pb-24 lg:grid-cols-[1.3fr_.7fr]" id="chart"><div><div className="mb-5 flex items-end justify-between"><h2 className="section-title">{t('charts')}</h2><Link className="text-xs font-bold text-default-500" href="/charts">View full chart</Link></div><Card className="apple-card px-5"><Card.Content>{chart.map((item, index) => <div className="chart-row" key={item[0]}><span className="font-bold text-primary">0{index + 1}</span><span className="album-cover">{item[0].slice(0, 2)}</span><div><strong className="block text-sm">{item[0]}</strong><span className="text-xs text-default-500">{item[1]}</span></div><span className="text-xs text-success">{item[2]}</span></div>)}</Card.Content></Card></div><Card className="apple-card"><Card.Content className="p-6"><h2 className="section-title mb-5 text-3xl">Coming up</h2>{upcoming.slice(0, 4).map((event) => <button className="flex w-full items-center gap-4 border-b border-divider py-4 text-left" key={`${event.artist}-${event.date}`} onClick={() => setSelected(event)}><span className="w-10 text-center text-[10px] font-bold text-primary">{event.date.slice(5)}<strong className="block text-xl text-foreground">{event.date.slice(-2)}</strong></span><span className="flex-1"><strong className="block text-sm">{event.artist} · {event.title}</strong><small className="text-xs text-default-500">{event.type}</small></span><span className="text-lg text-default-400">{tracked.includes(event.artist) ? '★' : '☆'}</span></button>)}{!upcoming.length && <p className="py-6 text-sm text-default-500">{t('noUpcoming')}</p>}<Button className="mt-5 w-full" onPress={goCalendar}>{t('comebackCalendar')}</Button></Card.Content></Card></section></main>
    {selected && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-5" role="dialog" aria-modal="true" onClick={() => setSelected(null)}><Card className="apple-card w-full max-w-md" onClick={(event) => event.stopPropagation()}><Card.Content className="p-7"><div className="flex h-44 items-end rounded-2xl bg-gradient-to-br from-primary-400 to-danger-300 p-5 text-4xl font-black text-white">{selected.artist}</div><h3 className="mt-6 text-3xl font-black">{selected.title}</h3><p className="mt-2 text-sm text-default-500">{selected.genre} · {selected.type}</p><Button className="mt-6 w-full" onPress={() => { toggleTracked(selected.artist); setSelected(null); }}>{tracked.includes(selected.artist) ? t('untrackArtist') : t('trackArtist')}</Button><Button className="mt-3 w-full" onPress={() => setSelected(null)}>{t('close')}</Button></Card.Content></Card></div>}
  </>;
}

function Stat({ value, label }: { value: string; label: string }) { return <div><strong className="block text-4xl font-medium tracking-tighter">{value}</strong><span className="text-xs text-primary-700">{label}</span></div>; }
