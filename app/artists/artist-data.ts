import type { ArtistProfile } from '../lib/domain';

export const artists = {
  ive: { name: 'IVE', genre: 'Girl group', color: 'from-violet-500 to-rose-400', events: [{ date: '2025.03.19', title: 'AFTERGLOW', type: 'EP release' }] },
  nmixx: { name: 'NMIXX', genre: 'Girl group', color: 'from-emerald-400 to-cyan-500', events: [{ date: '2025.03.03', title: 'Fe3O4: FORWARD', type: 'Album release' }] },
  boynextdoor: { name: 'BOYNEXTDOOR', genre: 'Boy group', color: 'from-sky-400 to-orange-400', events: [{ date: '2025.03.07', title: 'I LOVE YOU Today', type: 'Single release' }] },
  'le-sserafim': { name: 'LE SSERAFIM', genre: 'Girl group', color: 'from-rose-500 to-slate-900', events: [{ date: '2025.03.12', title: 'HOT', type: 'Mini album' }] },
  day6: { name: 'DAY6', genre: 'Band', color: 'from-amber-400 to-slate-800', events: [{ date: '2025.03.15', title: 'FOREVER', type: 'Concert' }] },
  txt: { name: 'TXT', genre: 'Boy group', color: 'from-blue-500 to-violet-500', events: [{ date: '2025.03.21', title: 'The Star Chapter', type: 'Full album' }] },
  aespa: { name: 'aespa', genre: 'Girl group', color: 'from-cyan-400 to-fuchsia-500', events: [{ date: '2025.03.24', title: 'Whiplash : Remixes', type: 'Single release' }] },
  woodz: { name: 'WOODZ', genre: 'Solo', color: 'from-emerald-900 to-amber-500', events: [{ date: '2025.03.27', title: 'Drowning', type: 'Concert' }] },
  riize: { name: 'RIIZE', genre: 'Boy group', color: 'from-orange-400 to-blue-500', events: [{ date: '2025.03.29', title: 'ODYSSEY', type: 'Mini album' }] }
} as const satisfies Record<string, ArtistProfile>;

export type ArtistSlug = keyof typeof artists;
