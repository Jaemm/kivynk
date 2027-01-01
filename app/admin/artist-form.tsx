'use client';

import { useEffect, useState } from 'react';
import { Button, Card, Input } from '@heroui/react';

type Artist = { slug: string; name: string; genre: string; agency: string; color_gradient?: string };
export function ArtistForm({ onSaved, preferredArtistSlug }: { onSaved: () => Promise<void>; preferredArtistSlug?: string }) {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [adminKey, setAdminKey] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('new');
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [genre, setGenre] = useState('Girl group');
  const [agency, setAgency] = useState('Other');
  const [colorGradient, setColorGradient] = useState('from-violet-500 to-rose-400');
  const [message, setMessage] = useState('');
  const [syncingExternal, setSyncingExternal] = useState(false);

  const loadArtists = async () => {
    const response = await fetch('/api/artists');
    const payload = await response.json() as { data?: Artist[] };
    setArtists(payload.data ?? []);
  };

  useEffect(() => { loadArtists().catch(() => setMessage('Unable to load artists.')); }, []);

  const selectArtist = (value: string) => {
    setSelectedSlug(value);
    const artist = artists.find((item) => item.slug === value);
    if (!artist) { setSlug(''); setName(''); setGenre('Girl group'); setAgency('Other'); setColorGradient('from-violet-500 to-rose-400'); return; }
    setSlug(artist.slug); setName(artist.name); setGenre(artist.genre); setAgency(artist.agency ?? 'Other'); setColorGradient(artist.color_gradient ?? 'from-violet-500 to-rose-400');
  };

  useEffect(() => {
    if (preferredArtistSlug && artists.some((artist) => artist.slug === preferredArtistSlug) && preferredArtistSlug !== selectedSlug) selectArtist(preferredArtistSlug);
  }, [artists, preferredArtistSlug]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const editing = selectedSlug !== 'new';
    const response = await fetch(editing ? `/api/artists/${selectedSlug}` : '/api/artists', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ slug, name, genre, agency, colorGradient }) });
    const payload = await response.json() as { error?: string };
    setMessage(response.ok ? (editing ? 'Artist updated.' : 'Artist created.') : (payload.error ?? 'Unable to save artist.'));
    if (response.ok) { await loadArtists(); await onSaved(); }
  };

  const syncExternalData = async () => {
    if (!adminKey) { setMessage('Enter the admin key first.'); return; }
    setSyncingExternal(true); setMessage('Syncing KOPIS events...');
    try {
      const response = await fetch('/api/admin/sync', { method: 'POST', headers: { 'x-admin-key': adminKey } });
      const payload = await response.json() as { kopis?: number; itunes?: number; youtube?: number; musicbrainz?: number; skipped?: number; errors?: string[]; error?: string };
      setMessage(response.ok ? `Bulk sync complete: ${payload.kopis ?? 0} KOPIS, ${payload.itunes ?? 0} iTunes album(s), ${payload.youtube ?? 0} YouTube video(s), ${payload.musicbrainz ?? 0} MusicBrainz release(s).${payload.errors?.length ? ` ${payload.errors.length} source(s) failed; retry later.` : ''}` : (payload.error ?? 'Bulk sync failed.'));
      if (response.ok) await onSaved();
    } catch { setMessage('External sync failed.'); } finally { setSyncingExternal(false); }
  };

  return <Card className="apple-card"><Card.Content className="p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-black tracking-tight">Artist management</h2><Button type="button" onPress={syncExternalData} isDisabled={syncingExternal}>{syncingExternal ? 'Syncing...' : 'Bulk sync'}</Button></div>
    <form className="mt-5 grid gap-4" onSubmit={save}>
      <Input aria-label="Admin API key" placeholder="Admin API key" type="password" value={adminKey} onChange={(event) => setAdminKey(event.target.value)} required />
      <label className="grid gap-2 text-sm font-semibold">Artist<select className="h-10 rounded-xl border border-divider bg-transparent px-3 font-normal" value={selectedSlug} onChange={(event) => selectArtist(event.target.value)}><option value="new">Create new artist</option>{artists.map((artist) => <option key={artist.slug} value={artist.slug}>{artist.name}</option>)}</select></label>
      <Input aria-label="Artist slug" placeholder="Artist slug, e.g. ive" value={slug} onChange={(event) => setSlug(event.target.value)} disabled={selectedSlug !== 'new'} required />
      <Input aria-label="Artist name" placeholder="Artist name" value={name} onChange={(event) => setName(event.target.value)} required />
      <Input aria-label="Genre" placeholder="Genre" value={genre} onChange={(event) => setGenre(event.target.value)} required />
      <label className="grid gap-2 text-sm font-semibold">Agency<select className="h-10 rounded-xl border border-divider bg-transparent px-3 font-normal" value={agency} onChange={(event) => setAgency(event.target.value)}><option>SM</option><option>YG</option><option>JYP</option><option>Other</option></select></label>
      <Input aria-label="Tailwind gradient" placeholder="from-violet-500 to-rose-400" value={colorGradient} onChange={(event) => setColorGradient(event.target.value)} required />
      <Button className="bg-primary text-white" type="submit">{selectedSlug === 'new' ? 'Create artist' : 'Update artist'}</Button>
    </form>
    {message && <p className="mt-4 text-sm text-default-500">{message}</p>}
  </Card.Content></Card>;
}
