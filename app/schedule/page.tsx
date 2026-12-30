'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button, Card, Chip, Input } from '@heroui/react';
import { CurrentTime } from '../components/current-time';
import { LanguageSwitcher } from '../components/language-switcher';
import { useLanguage } from '../components/language-provider';

type ScheduleEvent = { id: string; artist: string; title: string; type: string; genre: string; agency?: string; date: string; tone?: string; status: string };
type StatusFilter = 'all' | 'confirmed' | 'tentative' | 'cancelled';
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export default function SchedulePage() {
  const { t, months } = useLanguage();
  const [viewDate, setViewDate] = useState(() => new Date());
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [agency, setAgency] = useState('All');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [showPast, setShowPast] = useState(false);
  const [selected, setSelected] = useState<ScheduleEvent | null>(null);

  useEffect(() => { fetch('/api/events').then((response) => response.ok ? response.json() : Promise.reject()).then((payload: { data?: ScheduleEvent[] }) => setEvents(payload.data ?? [])).catch(() => undefined); }, []);

  const today = dateKey(new Date());
  const month = viewDate.getMonth();
  const year = viewDate.getFullYear();
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const genres = ['All', ...new Set(events.map((event) => event.genre).filter(Boolean))];
  const agencies = ['All', 'YG', 'JYP', 'SM', 'Other'];
  const filtered = useMemo(() => events.filter((event) => (showPast || event.date >= today) && (!query || `${event.artist} ${event.title}`.toLowerCase().includes(query.toLowerCase())) && (genre === 'All' || event.genre === genre) && (agency === 'All' || event.agency === agency) && (status === 'all' || event.status === status)), [agency, events, genre, query, showPast, status, today]);
  const monthEvents = filtered.filter((event) => event.date.startsWith(monthKey));
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + days }, (_, index) => index < firstDay ? null : index - firstDay + 1);

  return <main className="min-h-screen py-10"><div className="wrap"><nav className="mb-10 flex items-center justify-between"><Link href="/" className="text-xs font-black tracking-[.15em]">C<span className="text-primary">/</span>N COMEBACK NOTE</Link><div className="flex items-center gap-2"><CurrentTime /><LanguageSwitcher /></div></nav><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><Link href="/" className="text-sm font-bold text-default-500">{t('backToCalendar')}</Link><h1 className="section-title mt-5">{t('comebackCalendar')}</h1><p className="mt-2 text-default-500">{t('heroCopy2')}</p></div><div className="flex items-center gap-3"><Button className="h-9 min-w-9 rounded-full" onPress={() => setViewDate(new Date(year, month - 1, 1))}>←</Button><strong className="w-32 text-center text-sm">{months[month]} {year}</strong><Button className="h-9 min-w-9 rounded-full" onPress={() => setViewDate(new Date(year, month + 1, 1))}>→</Button></div></div><div className="mb-5 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm"><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><Input aria-label={t('searchArtistsAlbums')} className="max-w-sm" placeholder={t('searchArtistsAlbums')} value={query} onChange={(event) => setQuery(event.target.value)} /><div className="flex flex-wrap gap-2"><span className="self-center text-[10px] font-black uppercase tracking-wider text-default-400">{t('genre')}</span>{genres.map((item) => <button key={item} type="button" onClick={() => setGenre(item)}><Chip color={genre === item ? 'accent' : 'default'} variant={genre === item ? 'primary' : 'soft'}>{item === 'All' ? t('all') : item}</Chip></button>)}<span className="mx-1 self-center text-default-300">|</span><span className="self-center text-[10px] font-black uppercase tracking-wider text-default-400">{t('agency')}</span>{agencies.map((item) => <button key={item} type="button" onClick={() => setAgency(item)}><Chip color={agency === item ? 'accent' : 'default'} variant={agency === item ? 'primary' : 'soft'}>{item === 'All' ? t('all') : item}</Chip></button>)}</div></div><div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-black uppercase tracking-wider text-default-400">Status</span>{(['all', 'confirmed', 'tentative', 'cancelled'] as const).map((item) => <button key={item} type="button" onClick={() => setStatus(item)}><Chip color={status === item ? 'accent' : 'default'} variant={status === item ? 'primary' : 'soft'}>{item === 'all' ? t('all') : item}</Chip></button>)}<button type="button" onClick={() => setShowPast((value) => !value)}><Chip color={showPast ? 'warning' : 'default'} variant={showPast ? 'primary' : 'soft'}>{showPast ? 'Showing past' : 'Show past schedules'}</Chip></button></div></div><p className="mb-3 text-xs text-default-500">{t('showing')} {monthEvents.length} {t('events')}</p><Card className="apple-card overflow-hidden"><div className="grid grid-cols-7 border-b border-divider px-3 py-3 text-[10px] font-bold tracking-widest text-default-400"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div><div className="calendar-grid">{cells.map((day, index) => { const date = day ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : ''; const dayEvents = monthEvents.filter((event) => event.date === date); return <div className="calendar-cell" key={`${date}-${index}`}>{day && <span className={`text-xs font-bold ${date === today ? 'inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white' : 'text-default-400'}`}>{day}</span>}{dayEvents.map((event) => <button className={`event-card ${event.tone ?? 'blue'}`} key={`${event.id}-${event.title}`} onClick={() => setSelected(event)}><strong>{event.artist}</strong><span>{event.title}</span></button>)}</div>; })}</div></Card>{selected && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-5" role="dialog" aria-modal="true" onClick={() => setSelected(null)}><Card className="apple-card w-full max-w-md" onClick={(event) => event.stopPropagation()}><Card.Content className="p-7"><div className="flex h-40 items-end rounded-2xl bg-gradient-to-br from-primary-400 to-danger-300 p-5 text-4xl font-black text-white">{selected.artist}</div><h2 className="mt-5 text-3xl font-black">{selected.title}</h2><p className="mt-2 text-sm text-default-500">{selected.date} · {selected.type} · {selected.status}</p><Button className="mt-6 w-full" onPress={() => setSelected(null)}>{t('close')}</Button></Card.Content></Card></div>}</div></main>;
}
