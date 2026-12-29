import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { artists, type ArtistSlug } from '../artist-data';

export function generateStaticParams() { return Object.keys(artists).map((slug) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const artist = artists[slug as ArtistSlug];
  if (!artist) return { title: 'Artist not found · COMEBACK NOTE' };
  return { title: `${artist.name} comeback schedule · COMEBACK NOTE`, description: `Track ${artist.name} releases, concerts, and upcoming K-pop schedule updates.` };
}

export default async function ArtistPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const artist = artists[slug as ArtistSlug];
  if (!artist) notFound();
  return <main className="min-h-screen py-12"><div className="wrap"><Link href="/" className="text-sm font-bold text-default-500">← Back to calendar</Link><section className="mt-8 overflow-hidden rounded-[28px] border border-black/5 bg-white shadow-sm"><div className={`flex min-h-72 items-end bg-gradient-to-br ${artist.color} p-8 text-white`}><div><p className="mb-3 text-xs font-bold uppercase tracking-[.2em] opacity-80">{artist.genre} · Artist schedule</p><h1 className="text-6xl font-black tracking-tighter">{artist.name}</h1></div></div><div className="p-8"><div className="mb-8 flex items-end justify-between"><div><p className="eyebrow">UPCOMING RELEASES</p><h2 className="section-title text-3xl">Latest schedule</h2></div><Link href="/#calendar" className="text-sm font-bold text-primary">Open calendar</Link></div><div className="grid gap-4 sm:grid-cols-2">{artist.events.map((event) => <article className="rounded-2xl border border-black/5 bg-[#f5f5f7] p-5" key={event.date}><p className="text-xs font-bold tracking-widest text-primary">{event.date}</p><h3 className="mt-3 text-2xl font-black tracking-tight">{event.title}</h3><p className="mt-1 text-sm text-default-500">{event.type}</p></article>)}</div></div></section></div></main>;
}
