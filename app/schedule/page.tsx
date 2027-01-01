'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button, Card, Chip, Input } from '@heroui/react';
import { CurrentTime } from '../components/current-time';
import { LanguageSwitcher } from '../components/language-switcher';
import { AdSlot } from '../components/ad-slot';
import { useLanguage } from '../components/language-provider';

type ScheduleEvent = { id: string; artist: string; title: string; type: string; genre: string; agency?: string; date: string; endDate?: string; tone?: string; status: string; sourceUrl?: string; isConcert?: boolean };
type KopisEvent = { kopis_id: string; title: string; event_kind: 'concert' | 'fan-event' | 'other'; start_date: string; end_date?: string; source_url?: string };
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const formatConcertRange = (start: string, end?: string) => {
  const format = (value: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(`${value}T00:00:00`));
  const startLabel = format(start);
  return end && end !== start ? `${startLabel} — ${format(end)}` : startLabel;
};

export default function SchedulePage() {
  const { t, months } = useLanguage();
  const [viewDate, setViewDate] = useState(() => new Date());
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [agency, setAgency] = useState('All');
  const [selected, setSelected] = useState<ScheduleEvent | null>(null);
  const [mobileDate, setMobileDate] = useState(dateKey(new Date()));
  const [kopisEvents, setKopisEvents] = useState<ScheduleEvent[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const from = dateKey(new Date(viewDate.getFullYear(), viewDate.getMonth(), 1));
    const to = dateKey(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0));
    fetch(`/api/events?from=${from}&to=${to}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((payload: { data?: ScheduleEvent[] }) => setEvents(payload.data ?? []))
      .catch((error: unknown) => { if (!(error instanceof DOMException && error.name === 'AbortError')) setEvents([]); });
    return () => controller.abort();
  }, [viewDate]);

  const today = dateKey(new Date());
  const month = viewDate.getMonth();
  const year = viewDate.getFullYear();
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthEnd = new Date(year, month + 1, 0).getDate();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/kopis/events?from=${monthKey}-01&to=${monthKey}-${String(monthEnd).padStart(2, '0')}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((payload: { data?: KopisEvent[] }) => {
        setKopisEvents((payload.data ?? []).map((event) => ({
          id: `kopis-${event.kopis_id}`,
          artist: event.event_kind === 'fan-event' ? 'Fan event' : 'Concert',
          title: event.title,
          type: event.event_kind === 'fan-event' ? 'Fan event' : 'Concert',
          genre: 'K-pop',
          date: event.start_date,
          endDate: event.end_date,
          tone: 'pink',
          status: 'confirmed',
          sourceUrl: event.source_url,
          isConcert: true,
        })));
      })
      .catch((error: unknown) => { if (!(error instanceof DOMException && error.name === 'AbortError')) setKopisEvents([]); });
    return () => controller.abort();
  }, [monthEnd, monthKey]);

  const genres = ['All', ...new Set(events.map((event) => event.genre).filter(Boolean))];
  const agencies = ['All', 'YG', 'JYP', 'SM', 'Other'];
  const allCalendarEvents = useMemo(() => [...events, ...kopisEvents], [events, kopisEvents]);
  const filtered = useMemo(() => allCalendarEvents.filter((event) => (!query || `${event.artist} ${event.title}`.toLowerCase().includes(query.toLowerCase())) && (genre === 'All' || event.genre === genre) && (agency === 'All' || event.agency === agency)), [agency, allCalendarEvents, genre, query]);
  const monthEvents = filtered.flatMap((event) => {
    if (!event.isConcert || !event.endDate || event.endDate === event.date) return event.date.startsWith(monthKey) ? [event] : [];
    const expanded: ScheduleEvent[] = [];
    const cursor = new Date(`${event.date}T00:00:00`);
    const end = new Date(`${event.endDate}T00:00:00`);
    while (cursor <= end) {
      const date = dateKey(cursor);
      if (date.startsWith(monthKey)) {
        const rangePosition = date === event.date ? 'range-start' : date === event.endDate ? 'range-end' : 'range-middle';
        const rangeDays = Math.round((end.getTime() - new Date(`${event.date}T00:00:00`).getTime()) / 86400000) + 1;
        expanded.push({ ...event, date, tone: `${event.tone ?? 'pink'} ${rangePosition} range-${rangeDays}` });
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return expanded;
  });
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + days }, (_, index) => index < firstDay ? null : index - firstDay + 1);
  useEffect(() => {
    if (!mobileDate.startsWith(monthKey)) setMobileDate(monthEvents[0]?.date ?? `${monthKey}-01`);
  }, [mobileDate, monthEvents, monthKey]);
  const selectedMobileEvents = monthEvents.filter((event) => event.date === mobileDate);

  return <main className="min-h-screen py-10"><div className="wrap">
    <nav className="mb-10 flex items-center justify-between"><Link href="/" className="text-xs font-black tracking-[.15em]">C<span className="text-primary">/</span>N COMEBACK NOTE</Link><div className="flex items-center gap-2"><CurrentTime /><LanguageSwitcher /></div></nav>
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><Link href="/" className="text-sm font-bold text-default-500">{t('backToCalendar')}</Link><h1 className="section-title mt-5">{t('comebackCalendar')}</h1><p className="mt-2 text-default-500">{t('heroCopy2')}</p></div><div className="flex items-center gap-3"><Button className="h-9 min-w-9 rounded-full" onPress={() => setViewDate(new Date(year, month - 1, 1))}>←</Button><strong className="w-32 text-center text-sm">{months[month]} {year}</strong><Button className="h-9 min-w-9 rounded-full" onPress={() => setViewDate(new Date(year, month + 1, 1))}>→</Button></div></div>
    <div className="mb-5 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm"><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><Input aria-label={t('searchArtistsAlbums')} className="max-w-sm" placeholder={t('searchArtistsAlbums')} value={query} onChange={(event) => setQuery(event.target.value)} /><div className="flex flex-wrap gap-2"><span className="self-center text-[10px] font-black uppercase tracking-wider text-default-400">{t('genre')}</span>{genres.map((item) => <button key={item} type="button" onClick={() => setGenre(item)}><Chip color={genre === item ? 'accent' : 'default'} variant={genre === item ? 'primary' : 'soft'}>{item === 'All' ? t('all') : item}</Chip></button>)}<span className="mx-1 self-center text-default-300">|</span><span className="self-center text-[10px] font-black uppercase tracking-wider text-default-400">{t('agency')}</span>{agencies.map((item) => <button key={item} type="button" onClick={() => setAgency(item)}><Chip color={agency === item ? 'accent' : 'default'} variant={agency === item ? 'primary' : 'soft'}>{item === 'All' ? t('all') : item}</Chip></button>)}</div></div></div>
    <p className="mb-3 text-xs text-default-500">{t('showing')} {monthEvents.length} {t('events')}</p>
    <Card className="apple-card overflow-hidden desktop-calendar"><div className="grid grid-cols-7 border-b border-divider px-3 py-3 text-[10px] font-bold tracking-widest text-default-400"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div><div className="calendar-grid">{cells.map((day, index) => { const date = day ? `${monthKey}-${String(day).padStart(2, '0')}` : ''; const dayEvents = monthEvents.filter((event) => event.date === date); return <div className="calendar-cell" key={`${date}-${index}`}>{day && <span className={`text-xs font-bold ${date === today ? 'inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white' : 'text-default-400'}`}>{day}</span>}{dayEvents.map((event) => <button className={`event-card ${event.tone ?? 'blue'}`} key={`${event.id}-${event.title}`} onClick={() => setSelected(event)}><strong>{event.artist}</strong><span>{event.title}</span></button>)}</div>; })}</div></Card>
    <section className="mobile-calendar" aria-label="Mobile release calendar"><div className="mobile-calendar-month"><div className="mobile-calendar-weekdays">{['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((weekday) => <span key={weekday}>{weekday}</span>)}</div><div className="mobile-calendar-grid">{cells.map((day, index) => { const date = day ? `${monthKey}-${String(day).padStart(2, '0')}` : ''; const hasEvents = day ? monthEvents.some((event) => event.date === date) : false; return <button type="button" className={`mobile-calendar-day${!day ? ' empty' : ''}${date === mobileDate ? ' selected' : ''}${date === today ? ' today' : ''}`} key={`${date}-${index}`} disabled={!day} onClick={() => day && setMobileDate(date)}>{day && <><strong>{day}</strong>{hasEvents && <i aria-label="Has events" />}</>}</button>; })}</div></div><div className="mobile-calendar-events"><h2>{mobileDate === today ? `${new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(new Date(`${mobileDate}T00:00:00`))} · Today` : new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(new Date(`${mobileDate}T00:00:00`))}</h2>{selectedMobileEvents.length ? selectedMobileEvents.map((event) => <button className={`event-card ${event.tone ?? 'blue'}`} key={`${event.id}-${event.date}`} onClick={() => setSelected(event)}><strong>{event.type}</strong><span>{event.artist} · {event.title}</span></button>) : <p>No releases on this date.</p>}</div></section>
    {selected && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-5" role="dialog" aria-modal="true" onClick={() => setSelected(null)}><Card className="apple-card w-full max-w-md" onClick={(event) => event.stopPropagation()}><Card.Content className="p-7"><div className="flex h-40 items-end rounded-2xl bg-gradient-to-br from-primary-400 to-danger-300 p-5 text-4xl font-black text-white">{selected.artist}</div><h2 className="mt-5 text-3xl font-black">{selected.title}</h2><p className="mt-2 text-sm text-default-500">{selected.date} · {selected.type} · {selected.status}</p><Button className="mt-6 w-full" onClick={() => setSelected(null)}>{t('close')}</Button></Card.Content></Card></div>}
  </div></main>;
}
