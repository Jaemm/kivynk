'use client';

import { useEffect, useMemo, useState } from 'react';
import { Card, Chip, Input } from '@heroui/react';

type Concert = { kopis_id: string; title: string; event_kind: 'concert' | 'fan-event' | 'other'; start_date: string; end_date?: string; venue?: string; city?: string; poster_url?: string; source_url?: string };

const formatDate = (value: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T00:00:00`));

export default function ConcertsPage() {
  const [events, setEvents] = useState<Concert[]>([]);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | 'concert' | 'fan-event'>('all');

  useEffect(() => {
    fetch('/api/kopis/events').then((response) => response.ok ? response.json() : Promise.reject()).then((payload: { data?: Concert[] }) => setEvents(payload.data ?? [])).catch(() => undefined);
  }, []);

  const filtered = useMemo(() => events.filter((event) => {
    const matchesQuery = !query || `${event.title} ${event.venue ?? ''} ${event.city ?? ''}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (kind === 'all' || event.event_kind === kind);
  }), [events, kind, query]);

  return <main className="min-h-screen py-10"><div className="wrap"><div className="concerts-hero"><div><p className="eyebrow">KOPIS PUBLIC LISTINGS</p><h1 className="section-title">Concerts &amp; fan events</h1><p className="mt-3 max-w-xl text-default-500">Find upcoming K-pop concerts and fan events in one place.</p></div><div className="concerts-stat"><strong>{events.length.toString().padStart(2, '0')}</strong><span>upcoming events</span></div></div><div className="concerts-toolbar"><Input aria-label="Search concerts and fan events" className="max-w-sm" placeholder="Search events or venues" value={query} onChange={(event) => setQuery(event.target.value)} /><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setKind('all')}><Chip color={kind === 'all' ? 'accent' : 'default'} variant={kind === 'all' ? 'primary' : 'soft'}>All</Chip></button><button type="button" onClick={() => setKind('concert')}><Chip color={kind === 'concert' ? 'accent' : 'default'} variant={kind === 'concert' ? 'primary' : 'soft'}>Concerts</Chip></button><button type="button" onClick={() => setKind('fan-event')}><Chip color={kind === 'fan-event' ? 'accent' : 'default'} variant={kind === 'fan-event' ? 'primary' : 'soft'}>Fan events</Chip></button></div></div><div className="mb-4 flex items-center justify-between text-xs text-default-500"><span>{filtered.length} events found</span><span>Updated from cached KOPIS data</span></div>{filtered.length ? <div className="concerts-grid">{filtered.map((event) => <a className="concert-card" href={`/concerts/${event.kopis_id}`} key={`${event.title}-${event.start_date}`}><div className="concert-poster">{event.poster_url ? <img src={event.poster_url.replace(/^http:/, 'https:')} alt="" /> : <span>Kivynk</span>}<small>{event.event_kind === 'fan-event' ? 'Fan event' : 'Concert'}</small></div><div className="concert-card-copy"><span className="concert-kind">{event.event_kind === 'fan-event' ? 'FAN EVENT' : 'CONCERT'}</span><h2>{event.title}</h2><p>{formatDate(event.start_date)}{event.end_date && event.end_date !== event.start_date ? ` — ${formatDate(event.end_date)}` : ''}</p><span className="concert-location">{formatKopisLocation(event.venue, event.city)}</span><span className="concert-source">View details ↗</span></div></a>)}</div> : <Card className="apple-card"><div className="concerts-empty"><strong>No events found</strong><span>Try another search or sync the KOPIS cache.</span></div></Card>}</div></main>;
}

function formatKopisLocation(venue?: string, city?: string) {
  const venues: Record<string, string> = { '고척스카이돔': 'Gocheok Sky Dome', '잠실실내체육관': 'Jamsil Indoor Stadium', 'KSPO DOME': 'KSPO Dome', '올림픽공원': 'Olympic Park' };
  const cities: Record<string, string> = { '서울특별시': 'Seoul', '부산광역시': 'Busan', '인천광역시': 'Incheon', '대구광역시': 'Daegu', '대전광역시': 'Daejeon', '광주광역시': 'Gwangju', '울산광역시': 'Ulsan', '세종특별자치시': 'Sejong', '경기도': 'Gyeonggi-do', '강원특별자치도': 'Gangwon-do', '충청북도': 'North Chungcheong', '충청남도': 'South Chungcheong', '전라북도': 'North Jeolla', '전라남도': 'South Jeolla', '경상북도': 'North Gyeongsang', '경상남도': 'South Gyeongsang', '제주특별자치도': 'Jeju' };
  const translatedVenue = venue ? Object.entries(venues).find(([key]) => venue.includes(key))?.[1] : undefined;
  const translatedCity = city ? Object.entries(cities).find(([key]) => city.includes(key))?.[1] : undefined;
  return [translatedVenue, translatedCity].filter(Boolean).join(' · ') || 'Venue details available on KOPIS';
}
