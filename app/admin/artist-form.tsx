'use client';

import { useEffect, useState } from 'react';
import { Button, Card, Input } from '@heroui/react';

type Artist = { slug: string; name: string; genre: string; agency: string; color_gradient?: string; musicbrainz_id?: string | null };
type SyncItem = { title: string; date: string; type: string; sourceUrl: string };
type MusicBrainzMatch = { id: string; name: string; disambiguation?: string; country?: string };
type ItunesMatch = { id: string; title: string; artist: string; date?: string; type: string; sourceUrl?: string; artworkUrl?: string; copyright?: string; agency?: string };
type ExistingEvent = { title: string; date: string };
type ArtistDiscoveryMatch = { id: string; name: string; genre: string; sourceUrl?: string };
type BulkArtist = { slug: string; name: string; genre: string; agency: 'SM' | 'YG' | 'JYP'; gradient: string };

const agencyRosters: Record<BulkArtist['agency'], BulkArtist[]> = {
  SM: [
    { slug: 'aespa', name: 'aespa', genre: 'Girl group', agency: 'SM', gradient: 'from-cyan-400 to-fuchsia-500' },
    { slug: 'riize', name: 'RIIZE', genre: 'Boy group', agency: 'SM', gradient: 'from-orange-400 to-blue-500' },
    { slug: 'nct', name: 'NCT', genre: 'Boy group', agency: 'SM', gradient: 'from-emerald-400 to-cyan-500' },
    { slug: 'nct-127', name: 'NCT 127', genre: 'Boy group', agency: 'SM', gradient: 'from-lime-400 to-emerald-600' },
    { slug: 'nct-dream', name: 'NCT DREAM', genre: 'Boy group', agency: 'SM', gradient: 'from-sky-400 to-indigo-500' },
    { slug: 'red-velvet', name: 'Red Velvet', genre: 'Girl group', agency: 'SM', gradient: 'from-red-500 to-pink-500' },
    { slug: 'exo', name: 'EXO', genre: 'Boy group', agency: 'SM', gradient: 'from-slate-500 to-sky-500' },
    { slug: 'shinee', name: 'SHINee', genre: 'Boy group', agency: 'SM', gradient: 'from-amber-300 to-cyan-500' },
    { slug: 'girls-generation', name: "Girls' Generation", genre: 'Girl group', agency: 'SM', gradient: 'from-pink-400 to-violet-500' },
  ],
  JYP: [
    { slug: 'nmixx', name: 'NMIXX', genre: 'Girl group', agency: 'JYP', gradient: 'from-emerald-400 to-cyan-500' },
    { slug: 'day6', name: 'DAY6', genre: 'Band', agency: 'JYP', gradient: 'from-amber-400 to-slate-800' },
    { slug: 'twice', name: 'TWICE', genre: 'Girl group', agency: 'JYP', gradient: 'from-pink-400 to-orange-400' },
    { slug: 'stray-kids', name: 'Stray Kids', genre: 'Boy group', agency: 'JYP', gradient: 'from-slate-800 to-red-500' },
    { slug: 'itzy', name: 'ITZY', genre: 'Girl group', agency: 'JYP', gradient: 'from-fuchsia-500 to-violet-500' },
    { slug: 'xdinary-heroes', name: 'Xdinary Heroes', genre: 'Band', agency: 'JYP', gradient: 'from-indigo-500 to-slate-900' },
    { slug: 'nizi-u', name: 'NiziU', genre: 'Girl group', agency: 'JYP', gradient: 'from-rose-400 to-yellow-300' },
  ],
  YG: [
    { slug: 'blackpink', name: 'BLACKPINK', genre: 'Girl group', agency: 'YG', gradient: 'from-pink-500 to-slate-900' },
    { slug: 'babymonster', name: 'BABYMONSTER', genre: 'Girl group', agency: 'YG', gradient: 'from-violet-500 to-fuchsia-500' },
    { slug: 'treasure', name: 'TREASURE', genre: 'Boy group', agency: 'YG', gradient: 'from-blue-500 to-cyan-400' },
    { slug: 'bigbang', name: 'BIGBANG', genre: 'Boy group', agency: 'YG', gradient: 'from-yellow-400 to-red-500' },
    { slug: 'winner', name: 'WINNER', genre: 'Boy group', agency: 'YG', gradient: 'from-sky-400 to-indigo-500' },
    { slug: 'akmu', name: 'AKMU', genre: 'Duo', agency: 'YG', gradient: 'from-emerald-400 to-amber-400' },
    { slug: '2ne1', name: '2NE1', genre: 'Girl group', agency: 'YG', gradient: 'from-orange-500 to-pink-500' },
  ],
};

export function ArtistForm({ onSaved, preferredArtistSlug }: { onSaved: () => Promise<void>; preferredArtistSlug?: string }) {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [adminKey, setAdminKey] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('new');
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [genre, setGenre] = useState('Girl group');
  const [agency, setAgency] = useState('Other');
  const [colorGradient, setColorGradient] = useState('from-violet-500 to-rose-400');
  const [musicbrainzId, setMusicbrainzId] = useState('');
  const [message, setMessage] = useState('');
  const [syncItems, setSyncItems] = useState<SyncItem[]>([]);
  const [matches, setMatches] = useState<MusicBrainzMatch[]>([]);
  const [itunesMatches, setItunesMatches] = useState<ItunesMatch[]>([]);
  const [selectedItunesIds, setSelectedItunesIds] = useState<string[]>([]);
  const [discoveryQuery, setDiscoveryQuery] = useState('K-pop');
  const [discoveryMatches, setDiscoveryMatches] = useState<ArtistDiscoveryMatch[]>([]);
  const [bulkAgency, setBulkAgency] = useState<BulkArtist['agency']>('SM');
  const [bulkCandidates, setBulkCandidates] = useState<BulkArtist[]>([]);
  const [bulkSelected, setBulkSelected] = useState<string[]>([]);
  const [syncing, setSyncing] = useState(false);

  const loadArtists = async () => {
    const response = await fetch('/api/artists');
    const payload = await response.json() as { data?: Artist[] };
    setArtists(payload.data ?? []);
  };

  useEffect(() => { loadArtists().catch(() => setMessage('Unable to load artists.')); }, []);

  const selectArtist = (value: string) => {
    setSelectedSlug(value); setMatches([]); setItunesMatches([]); setSelectedItunesIds([]); setSyncItems([]);
    const artist = artists.find((item) => item.slug === value);
    if (!artist) { setSlug(''); setName(''); setGenre('Girl group'); setAgency('Other'); setColorGradient('from-violet-500 to-rose-400'); setMusicbrainzId(''); return; }
    setSlug(artist.slug); setName(artist.name); setGenre(artist.genre); setAgency(artist.agency ?? 'Other'); setColorGradient(artist.color_gradient ?? 'from-violet-500 to-rose-400'); setMusicbrainzId(artist.musicbrainz_id ?? '');
  };

  useEffect(() => {
    if (preferredArtistSlug && artists.some((artist) => artist.slug === preferredArtistSlug) && preferredArtistSlug !== selectedSlug) selectArtist(preferredArtistSlug);
  }, [artists, preferredArtistSlug]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const editing = selectedSlug !== 'new';
    const response = await fetch(editing ? `/api/artists/${selectedSlug}` : '/api/artists', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ slug, name, genre, agency, colorGradient, musicbrainzId: musicbrainzId || undefined }) });
    const payload = await response.json() as { error?: string };
    setMessage(response.ok ? (editing ? 'Artist updated.' : 'Artist created.') : (payload.error ?? 'Unable to save artist.'));
    if (response.ok) { await loadArtists(); await onSaved(); }
  };

  const searchMusicBrainz = async () => {
    if (!name.trim() || !adminKey) { setMessage('Enter the admin key and artist name first.'); return; }
    setSyncing(true); setMessage('');
    try { const response = await fetch(`/api/sync/musicbrainz?q=${encodeURIComponent(name)}`, { headers: { 'x-admin-key': adminKey } }); const payload = await response.json() as { data?: MusicBrainzMatch[]; error?: string }; if (!response.ok) { setMessage(payload.error ?? 'Unable to search MusicBrainz.'); return; } setMatches(payload.data ?? []); setMessage(`Found ${payload.data?.length ?? 0} artist match(es).`); } catch { setMessage('Unable to search MusicBrainz.'); } finally { setSyncing(false); }
  };

  const searchItunes = async () => {
    if (!name.trim() || !adminKey) { setMessage('Enter the admin key and artist name first.'); return; }
    setSyncing(true); setMessage('');
    try {
      const [response, eventsResponse] = await Promise.all([fetch(`/api/sync/itunes?q=${encodeURIComponent(name)}`, { headers: { 'x-admin-key': adminKey } }), fetch(`/api/events?artist=${encodeURIComponent(selectedSlug)}`)]);
      const payload = await response.json() as { data?: ItunesMatch[]; error?: string };
      if (!response.ok) { setMessage(payload.error ?? 'Unable to search iTunes.'); return; }
      const eventsPayload = await eventsResponse.json() as { data?: ExistingEvent[] };
      const existing = new Set((eventsPayload.data ?? []).map((event) => `${event.title.trim().toLowerCase()}|${event.date}`));
      const freshMatches = (payload.data ?? []).filter((item) => !item.date || !existing.has(`${item.title.trim().toLowerCase()}|${item.date}`));
      setItunesMatches(freshMatches); setSelectedItunesIds([]);
      const detectedAgencies = [...new Set(freshMatches.map((item) => item.agency).filter((item): item is string => Boolean(item)))];
      if (detectedAgencies.length === 1) { setAgency(detectedAgencies[0]); setMessage(`Found ${freshMatches.length} new iTunes album(s). Detected agency: ${detectedAgencies[0]}. Click Update artist to save it.`); }
      else setMessage(`Found ${freshMatches.length} new iTunes album(s).${freshMatches.length < (payload.data?.length ?? 0) ? ` Hidden ${payload.data!.length - freshMatches.length} already registered.` : ''}`);
    } catch { setMessage('Unable to search iTunes.'); } finally { setSyncing(false); }
  };

  const searchArtists = async () => {
    if (!discoveryQuery.trim() || !adminKey) { setMessage('Enter the admin key and a discovery keyword first.'); return; }
    setSyncing(true); setMessage('');
    try { const response = await fetch(`/api/sync/itunes?q=${encodeURIComponent(discoveryQuery)}&entity=artist`, { headers: { 'x-admin-key': adminKey } }); const payload = await response.json() as { data?: ArtistDiscoveryMatch[]; error?: string }; if (!response.ok) { setMessage(payload.error ?? 'Unable to discover artists.'); return; } setDiscoveryMatches(payload.data ?? []); setMessage(`Found ${payload.data?.length ?? 0} artist result(s).`); } catch { setMessage('Unable to discover artists.'); } finally { setSyncing(false); }
  };

  const useDiscoveredArtist = (artist: ArtistDiscoveryMatch) => {
    const nextSlug = artist.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    setSelectedSlug('new'); setSlug(nextSlug); setName(artist.name); setGenre(artist.genre); setDiscoveryMatches([]); setMessage(`${artist.name} selected. Choose the agency and click Create artist.`);
  };

  const prepareBulkRoster = (agencyName: BulkArtist['agency']) => {
    const existingSlugs = new Set(artists.map((artist) => artist.slug));
    const candidates = agencyRosters[agencyName].filter((artist) => !existingSlugs.has(artist.slug));
    setBulkAgency(agencyName); setBulkCandidates(candidates); setBulkSelected(candidates.map((artist) => artist.slug)); setMessage(`${candidates.length} new ${agencyName} artist(s) ready to add.`);
  };

  const addBulkArtists = async () => {
    const selected = bulkCandidates.filter((artist) => bulkSelected.includes(artist.slug));
    if (!selected.length) { setMessage('Select at least one artist to add.'); return; }
    setSyncing(true); setMessage(`Adding ${selected.length} artist(s)...`);
    let added = 0;
    let failed = 0;
    for (const artist of selected) {
      try {
        const response = await fetch('/api/artists', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ slug: artist.slug, name: artist.name, genre: artist.genre, agency: artist.agency, colorGradient: artist.gradient }) });
        if (response.ok) added += 1; else failed += 1;
      } catch { failed += 1; }
    }
    await loadArtists(); await onSaved(); setBulkCandidates([]); setBulkSelected([]); setMessage(`Added ${added} artist(s)${failed ? `; ${failed} failed.` : '.'}`); setSyncing(false);
  };

  const importItunes = async (item: ItunesMatch) => {
    if (selectedSlug === 'new' || !item.date) { setMessage('Select an existing artist and use an item with a release date.'); return; }
    setSyncing(true); setMessage('');
    try { const response = await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ artistSlug: selectedSlug, title: item.title, type: item.type === 'Album' ? 'Album release' : 'Single release', date: item.date, sourceTimezone: 'UTC', timezoneMode: 'date', status: 'tentative', sourceUrl: item.sourceUrl, tone: 'blue' }) }); const payload = await response.json() as { error?: string }; setMessage(response.ok ? `${item.title} imported as tentative.` : (payload.error ?? 'Unable to import release.')); if (response.ok) { setItunesMatches((current) => current.filter((match) => match.id !== item.id)); await onSaved(); } } catch { setMessage('Unable to import release.'); } finally { setSyncing(false); }
  };

  const importSelectedItunes = async (items: ItunesMatch[]) => {
    const importable = items.filter((item) => item.date);
    if (selectedSlug === 'new' || !importable.length) { setMessage('Select an existing artist and at least one release with a date.'); return; }
    setSyncing(true); setMessage(`Importing ${importable.length} album(s)...`);
    let imported = 0;
    let failed = 0;
    const importedIds: string[] = [];
    for (const item of importable) {
      try {
        const response = await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ artistSlug: selectedSlug, title: item.title, type: item.type === 'Album' ? 'Album release' : 'Single release', date: item.date, sourceTimezone: 'UTC', timezoneMode: 'date', status: 'tentative', sourceUrl: item.sourceUrl, tone: 'blue' }) });
        if (response.ok) { imported += 1; importedIds.push(item.id); } else failed += 1;
      } catch { failed += 1; }
    }
    setItunesMatches((current) => current.filter((match) => !importedIds.includes(match.id))); setSelectedItunesIds([]); setMessage(`Imported ${imported} tentative album(s)${failed ? `; ${failed} failed or already existed.` : '.'}`); if (imported) await onSaved(); setSyncing(false);
  };

  const syncMusicBrainz = async (commit: boolean) => {
    if (selectedSlug === 'new') { setMessage('Select an existing artist first.'); return; }
    setSyncing(true); setMessage('');
    try { const response = await fetch('/api/sync/musicbrainz', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ artistSlug: selectedSlug, commit }) }); const payload = await response.json() as { data?: SyncItem[]; error?: string }; if (!response.ok) { setMessage(payload.error ?? 'Unable to sync MusicBrainz.'); return; } setSyncItems(payload.data ?? []); setMessage(commit ? `Imported ${payload.data?.length ?? 0} release(s).` : `Found ${payload.data?.length ?? 0} release candidate(s).`); if (commit) await onSaved(); } catch { setMessage('Unable to sync MusicBrainz.'); } finally { setSyncing(false); }
  };

  return <Card className="apple-card"><Card.Content className="p-6">
    <h2 className="text-2xl font-black tracking-tight">Artist management</h2>
    <form className="mt-5 grid gap-4" onSubmit={save}>
      <Input aria-label="Admin API key" placeholder="Admin API key" type="password" value={adminKey} onChange={(event) => setAdminKey(event.target.value)} required />
      <div className="rounded-xl border border-divider p-3"><div className="flex flex-wrap items-center gap-2"><Input aria-label="Discover artists" className="min-w-48 flex-1" placeholder="Search artists, e.g. K-pop" value={discoveryQuery} onChange={(event) => setDiscoveryQuery(event.target.value)} /><Button type="button" onPress={searchArtists} isDisabled={syncing}>Discover artists</Button></div><p className="mt-2 text-xs text-default-500">Search the iTunes artist catalog, then choose an artist to fill the form.</p>{discoveryMatches.length > 0 && <div className="mt-3 divide-y divide-divider rounded-lg border border-divider">{discoveryMatches.map((artist) => <div className="flex items-center gap-3 p-2" key={artist.id}><span className="min-w-0 flex-1"><strong className="block truncate text-sm">{artist.name}</strong><small className="text-xs text-default-500">{artist.genre}</small></span>{artist.sourceUrl && <a className="text-xs font-bold text-primary" href={artist.sourceUrl} target="_blank" rel="noreferrer">Apple</a>}<Button type="button" size="sm" onPress={() => useDiscoveredArtist(artist)} isDisabled={syncing}>Use artist</Button></div>)}</div>}</div>
      <div className="rounded-xl border border-divider p-3"><div className="flex flex-wrap items-center gap-2"><span className="text-sm font-bold">Agency starter roster</span>{(['SM', 'JYP', 'YG'] as const).map((agencyName) => <Button key={agencyName} type="button" size="sm" variant={bulkAgency === agencyName ? 'primary' : 'ghost'} onPress={() => prepareBulkRoster(agencyName)} isDisabled={syncing}>{agencyName}</Button>)}<Button type="button" size="sm" className="bg-primary text-white" onPress={addBulkArtists} isDisabled={syncing || bulkSelected.length === 0}>Add selected ({bulkSelected.length})</Button></div><p className="mt-2 text-xs text-default-500">Starter rosters are curated lists, and already registered artists are excluded automatically.</p>{bulkCandidates.length > 0 && <div className="mt-3 divide-y divide-divider rounded-lg border border-divider">{bulkCandidates.map((artist) => <label className="flex items-center gap-3 p-2" key={artist.slug}><input type="checkbox" checked={bulkSelected.includes(artist.slug)} disabled={syncing} onChange={(event) => setBulkSelected((current) => event.target.checked ? [...current, artist.slug] : current.filter((slug) => slug !== artist.slug))} /><span className="text-sm font-semibold">{artist.name}</span><span className="ml-auto text-xs text-default-500">{artist.genre}</span></label>)}</div>}</div>
      <label className="grid gap-2 text-sm font-semibold">Artist for sync and iTunes search<select className="h-10 rounded-xl border border-divider bg-transparent px-3 font-normal" value={selectedSlug} onChange={(event) => selectArtist(event.target.value)}><option value="new">Create new artist</option>{artists.map((artist) => <option key={artist.slug} value={artist.slug}>{artist.name}</option>)}</select><span className="text-xs font-normal text-default-500">Choose an existing artist here before using Search iTunes.</span></label>
      <Input aria-label="Artist slug" placeholder="Artist slug, e.g. ive" value={slug} onChange={(event) => setSlug(event.target.value)} disabled={selectedSlug !== 'new'} required />
      <div className="flex gap-2"><Input className="flex-1" aria-label="Artist name" placeholder="Artist name" value={name} onChange={(event) => setName(event.target.value)} required /><Button type="button" onPress={searchMusicBrainz} isDisabled={syncing}>Find ID</Button><Button type="button" onPress={searchItunes} isDisabled={syncing}>Search iTunes</Button></div>
      <Input aria-label="Genre" placeholder="Genre" value={genre} onChange={(event) => setGenre(event.target.value)} required /><label className="grid gap-2 text-sm font-semibold">Agency<select className="h-10 rounded-xl border border-divider bg-transparent px-3 font-normal" value={agency} onChange={(event) => setAgency(event.target.value)}><option>SM</option><option>YG</option><option>JYP</option><option>Other</option></select></label><Input aria-label="Tailwind gradient" placeholder="from-violet-500 to-rose-400" value={colorGradient} onChange={(event) => setColorGradient(event.target.value)} required /><Input aria-label="MusicBrainz artist ID" placeholder="MusicBrainz artist ID (optional)" value={musicbrainzId} onChange={(event) => setMusicbrainzId(event.target.value)} />
      {matches.length > 0 && <div className="rounded-xl border border-divider p-2">{matches.map((match) => <button className="flex w-full items-center justify-between rounded-lg p-2 text-left hover:bg-default-100" key={match.id} type="button" onClick={() => { setMusicbrainzId(match.id); setMatches([]); setMessage('MusicBrainz ID selected. Save the artist to continue.'); }}><span className="text-sm font-semibold">{match.name}<small className="ml-2 text-xs font-normal text-default-500">{match.disambiguation ?? match.country ?? ''}</small></span><code className="text-[10px] text-default-500">{match.id}</code></button>)}</div>}
      {itunesMatches.length > 0 && <div className="rounded-xl border border-divider p-2"><div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-divider px-2 pb-2"><span className="text-xs font-bold text-default-500">{selectedItunesIds.length} selected</span><div className="flex gap-2"><Button type="button" size="sm" variant="ghost" onPress={() => setSelectedItunesIds(itunesMatches.filter((match) => match.date).map((match) => match.id))} isDisabled={syncing}>Select all</Button><Button type="button" size="sm" onPress={() => importSelectedItunes(itunesMatches.filter((match) => selectedItunesIds.includes(match.id)))} isDisabled={syncing || selectedItunesIds.length === 0}>Import selected</Button><Button type="button" size="sm" className="bg-primary text-white" onPress={() => importSelectedItunes(itunesMatches)} isDisabled={syncing}>Import all</Button></div></div>{itunesMatches.map((match) => <div className="flex items-center gap-3 rounded-lg p-2" key={match.id}><input aria-label={`Select ${match.title}`} type="checkbox" checked={selectedItunesIds.includes(match.id)} disabled={syncing || !match.date} onChange={(event) => setSelectedItunesIds((current) => event.target.checked ? [...current, match.id] : current.filter((id) => id !== match.id))} /><span className="min-w-0 flex-1"><strong className="block truncate text-sm">{match.title}</strong><small className="text-xs text-default-500">{match.date ?? 'Date unavailable'} · {match.type}{match.agency ? ` · ${match.agency}` : ''}</small></span>{match.sourceUrl && <a className="text-xs font-bold text-primary" href={match.sourceUrl} target="_blank" rel="noreferrer">Apple</a>}<Button type="button" size="sm" onPress={() => importItunes(match)} isDisabled={syncing || !match.date}>Import tentative</Button></div>)}</div>}
      <Button className="bg-primary text-white" type="submit">{selectedSlug === 'new' ? 'Create artist' : 'Update artist'}</Button>
    </form>
    <div className="mt-6 border-t border-divider pt-5"><div className="flex items-center justify-between gap-3"><div><h3 className="font-bold">MusicBrainz sync</h3><p className="text-xs text-default-500">Preview release groups before importing them.</p></div><Button type="button" onPress={() => syncMusicBrainz(false)} isDisabled={syncing || selectedSlug === 'new'}>{syncing ? 'Syncing…' : 'Sync MusicBrainz'}</Button></div>{syncItems.length > 0 && <><div className="mt-4 divide-y divide-divider rounded-xl border border-divider">{syncItems.map((item) => <div className="flex items-center gap-3 p-3" key={`${item.date}-${item.title}`}><span className="w-24 shrink-0 text-xs font-bold text-primary">{item.date}</span><span className="min-w-0 flex-1 truncate text-sm font-semibold">{item.title}</span><span className="text-xs text-default-500">{item.type}</span></div>)}</div><Button className="mt-3 w-full bg-primary text-white" type="button" onPress={() => syncMusicBrainz(true)} isDisabled={syncing}>Import reviewed releases</Button></>}{message && <p className="mt-3 text-sm text-default-500">{message}</p>}</div>
  </Card.Content></Card>;
}
