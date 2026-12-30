'use client';

import Link from 'next/link';
import { Card } from '@heroui/react';
import { useLanguage } from '../components/language-provider';
import { PublicHeader } from '../components/public-header';
import { weeklyChart } from './chart-data';

export function ChartContent() {
  const { t } = useLanguage();
  return <main className="min-h-screen pb-12"><PublicHeader /><div className="wrap"><Link href="/" className="text-sm font-bold text-default-500">{t('backToCalendar')}</Link><div className="mb-10 mt-10"><h1 className="section-title">{t('charts')}</h1><p className="mt-3 max-w-xl text-default-500">{t('exploreArtists')}</p></div><Card className="apple-card px-6"><Card.Content>{weeklyChart.map((item) => <div className="flex items-center gap-5 border-b border-divider py-5 last:border-0" key={item.artist}><span className="w-8 text-sm font-black text-primary">{item.rank}</span><span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${item.tone} text-sm font-black text-white`}>{item.artist.slice(0, 2)}</span><div className="flex-1"><strong className="block text-lg">{item.artist}</strong><span className="text-sm text-default-500">{item.title}</span></div><span className={item.change === '-1' ? 'text-sm font-bold text-danger' : 'text-sm font-bold text-success'}>{item.change}</span></div>)}</Card.Content></Card><Link className="mt-8 inline-block text-sm font-bold text-primary" href="/artists">{t('directory')}</Link></div></main>;
}
