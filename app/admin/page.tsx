'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button, Card, Chip, Input } from '@heroui/react';
import { ArtistForm } from './artist-form';

type Artist = { slug: string; name: string; genre: string };
type AdminEvent = { id: string; artist_slug: string; artist: string; title: string; type: string; date: string; status: string; starts_at_utc?: string | null; source_url?: string | null };
type EventFilter = 'all' | 'confirmed' | 'tentative' | 'cancelled';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'artists' | 'events'>('artists');
  const [artists, setArtists] = useState<Artist[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [adminKey, setAdminKey] = useState('');
  const [artistSlug, setArtistSlug] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Album release');
  const [date, setDate] = useState('');
  const [startsAtUtc, setStartsAtUtc] = useState('');
  const [sourceTimezone, setSourceTimezone] = useState('Asia/Seoul');
  const [status, setStatus] = useState('confirmed');
  const [sourceUrl, setSourceUrl] = useState('');
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [eventFilter, setEventFilter] = useState<EventFilter>('all');

  const loadData = async () => {
    const [artistResponse, eventResponse] = await Promise.all([fetch('/api/artists'), fetch('/api/events')]);
    const artistPayload = await artistResponse.json() as { data?: Artist[] };
    const eventPayload = await eventResponse.json() as { data?: AdminEvent[] };
    setArtists(artistPayload.data ?? []);
    setEvents((eventPayload.data ?? []).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 50));
    if (!artistSlug && artistPayload.data?.[0]) setArtistSlug(artistPayload.data[0].slug);
  };
  useEffect(() => { loadData().catch(() => setMessage('Unable to load admin data.')); }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setMessage('');
    const response = await fetch(editingId ? `/api/events/${editingId}` : '/api/events', { method: editingId ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ artistSlug, title, type, date, startsAtUtc: startsAtUtc || undefined, sourceTimezone, timezoneMode: startsAtUtc ? 'datetime' : 'date', status, sourceUrl: sourceUrl || undefined, tone: 'blue' }) });
    const payload = await response.json() as { error?: string };
    if (!response.ok) { setMessage(payload.error ?? 'Unable to save event.'); return; }
    setTitle(''); setDate(''); setStartsAtUtc(''); setSourceUrl(''); setEditingId(null); setMessage(editingId ? 'Event updated.' : 'Event created.'); await loadData();
  };
  const editEvent = (item: AdminEvent) => { setActiveTab('events'); setEditingId(item.id); setArtistSlug(item.artist_slug); setTitle(item.title); setType(item.type); setDate(item.date); setStartsAtUtc(item.starts_at_utc?.slice(0, 19) ?? ''); setStatus(item.status); setSourceUrl(item.source_url ?? ''); setMessage('Editing event.'); };
  const cancelEdit = () => { setEditingId(null); setTitle(''); setDate(''); setStartsAtUtc(''); setSourceUrl(''); setMessage(''); };
  const removeEvent = async (id: string) => { const response = await fetch(`/api/events/${id}`, { method: 'DELETE', headers: { 'x-admin-key': adminKey } }); setMessage(response.ok ? 'Event deleted.' : 'Unable to delete event.'); if (response.ok) await loadData(); };
  const visibleEvents = useMemo(() => eventFilter === 'all' ? events : events.filter((item) => item.status === eventFilter), [eventFilter, events]);

  return <main className="min-h-screen bg-[#f5f5f7] py-12"><div className="wrap max-w-6xl"><div className="mb-8 flex items-start justify-between gap-4"><div><a href="/" className="text-sm font-bold text-default-500">Back to calendar</a><h1 className="mt-5 text-4xl font-black tracking-tight">Schedule admin</h1><p className="mt-2 text-sm text-default-500">Manage artists and publish reliable schedule information.</p></div><span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-default-500 shadow-sm">Local workspace</span></div><div className="mb-6 inline-flex rounded-2xl border border-black/5 bg-white p-1 shadow-sm" role="tablist" aria-label="Admin sections"><button className={`rounded-xl px-5 py-2.5 text-sm font-bold ${activeTab === 'artists' ? 'bg-primary text-white' : 'text-default-500'}`} onClick={() => setActiveTab('artists')} role="tab" aria-selected={activeTab === 'artists'}>Artists</button><button className={`rounded-xl px-5 py-2.5 text-sm font-bold ${activeTab === 'events' ? 'bg-primary text-white' : 'text-default-500'}`} onClick={() => setActiveTab('events')} role="tab" aria-selected={activeTab === 'events'}>Events</button></div>{activeTab === 'artists' ? <section role="tabpanel"><ArtistForm onSaved={loadData} preferredArtistSlug={artistSlug} /></section> : <section className="grid gap-6" role="tabpanel"><Card className="apple-card"><Card.Content className="p-6"><div className="mb-5"><h2 className="text-2xl font-black">{editingId ? 'Edit event' : 'Create event'}</h2><p className="mt-1 text-sm text-default-500">Confirmed events require an official source URL.</p></div><form className="grid gap-4 md:grid-cols-2" onSubmit={submit}><Input className="md:col-span-2" aria-label="Admin API key" placeholder="Admin API key" type="password" value={adminKey} onChange={(event) => setAdminKey(event.target.value)} required /><label className="grid gap-2 text-sm font-semibold">Artist<select className="h-10 rounded-xl border border-divider bg-transparent px-3 font-normal" value={artistSlug} onChange={(event) => setArtistSlug(event.target.value)} required>{artists.map((artist) => <option key={artist.slug} value={artist.slug}>{artist.name}</option>)}</select></label><Input aria-label="Event title" placeholder="Event title" value={title} onChange={(event) => setTitle(event.target.value)} required /><label className="grid gap-2 text-sm font-semibold">Type<select className="h-10 rounded-xl border border-divider bg-transparent px-3 font-normal" value={type} onChange={(event) => setType(event.target.value)}><option>Album release</option><option>Single release</option><option>Mini album</option><option>Concert</option><option>Tour</option></select></label><Input aria-label="Event date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required /><Input aria-label="UTC start time" placeholder="UTC start time, e.g. 2025-03-19T09:00:00Z" value={startsAtUtc} onChange={(event) => setStartsAtUtc(event.target.value)} /><Input aria-label="Source timezone" placeholder="Source timezone" value={sourceTimezone} onChange={(event) => setSourceTimezone(event.target.value)} required /><label className="grid gap-2 text-sm font-semibold">Status<select className="h-10 rounded-xl border border-divider bg-transparent px-3 font-normal" value={status} onChange={(event) => setStatus(event.target.value)}><option value="confirmed">Confirmed</option><option value="tentative">Tentative</option><option value="cancelled">Cancelled</option></select></label><Input className="md:col-span-2" aria-label="Source URL" placeholder={status === 'confirmed' ? 'Official source URL (required)' : 'Source URL (optional)'} type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} required={status === 'confirmed'} /><div className="flex gap-3 md:col-span-2"><Button className="bg-primary text-white" type="submit">{editingId ? 'Update event' : 'Create event'}</Button>{editingId && <Button type="button" onPress={cancelEdit}>Cancel</Button>}</div>{message && <p className="text-sm text-default-500 md:col-span-2">{message}</p>}</form></Card.Content></Card><Card className="apple-card"><Card.Content className="p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-black">Recent events</h2><p className="mt-1 text-xs text-default-500">Showing {visibleEvents.length} of {events.length} · newest first</p></div><div className="flex flex-wrap gap-2">{(['all', 'confirmed', 'tentative', 'cancelled'] as const).map((filter) => <button key={filter} type="button" onClick={() => setEventFilter(filter)}><Chip color={eventFilter === filter ? 'accent' : 'default'} variant={eventFilter === filter ? 'primary' : 'soft'}>{filter === 'all' ? 'All' : filter}</Chip></button>)}</div></div><div className="mt-4 divide-y divide-divider">{visibleEvents.map((item) => <div className="flex items-center gap-3 py-3" key={item.id}><div className="min-w-0 flex-1"><strong className="block truncate">{item.artist} · {item.title}</strong><span className="text-sm text-default-500">{item.date} · {item.type} · {item.status}</span></div><Button size="sm" variant="ghost" onPress={() => editEvent(item)}>Edit</Button><Button size="sm" variant="ghost" onPress={() => removeEvent(item.id)}>Delete</Button></div>)}{!visibleEvents.length && <p className="py-8 text-center text-sm text-default-500">No events in this status.</p>}</div></Card.Content></Card></section>}</div></main>;
}
