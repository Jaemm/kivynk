import type { Metadata } from 'next';
import Link from 'next/link';
import { Card } from '@heroui/react';
import { weeklyChart } from './chart-data';

export const metadata: Metadata = {
  title: 'K-pop weekly chart · COMEBACK NOTE',
  description: 'Explore this week\'s K-pop release chart and discover the artists leading the conversation.',
};

export default function ChartsPage() {
  return <main className="min-h-screen py-12"><div className="wrap"><Link href="/" className="text-sm font-bold text-default-500">Back to calendar</Link><div className="mb-10 mt-10"><h1 className="section-title">This week&apos;s chart</h1><p className="mt-3 max-w-xl text-default-500">The K-pop releases shaping this week, ranked in one clear view.</p></div><Card className="apple-card px-6"><Card.Content>{weeklyChart.map((item) => <div className="flex items-center gap-5 border-b border-divider py-5 last:border-0" key={item.artist}><span className="w-8 text-sm font-black text-primary">{item.rank}</span><span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${item.tone} text-sm font-black text-white`}>{item.artist.slice(0, 2)}</span><div className="flex-1"><strong className="block text-lg">{item.artist}</strong><span className="text-sm text-default-500">{item.title}</span></div><span className={item.change === '-1' ? 'text-sm font-bold text-danger' : 'text-sm font-bold text-success'}>{item.change}</span></div>)}</Card.Content></Card><Link className="mt-8 inline-block text-sm font-bold text-primary" href="/artists">Browse artist schedules</Link></div></main>;
}
