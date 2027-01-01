'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Card } from '@heroui/react';
import { useLanguage } from '../components/language-provider';
import { PublicHeader } from '../components/public-header';

type ChartItem = { rank: number; artist: string; title: string; artworkUrl?: string; sourceUrl?: string };
type ChartSnapshot = { date: string; items: ChartItem[] };

const HISTORY_KEY = 'kivynk-chart-history-v1';

const formatSnapshotDate = (date: string) => new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}).format(new Date(`${date}T00:00:00`));

export function ChartContent() {
  const { t } = useLanguage();
  const [chart, setChart] = useState<ChartItem[]>([]);
  const [history, setHistory] = useState<ChartSnapshot[]>([]);

  useEffect(() => {
    const loadHistory = () => fetch('/api/chart/history?limit=30')
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((payload: { data?: ChartSnapshot[] }) => setHistory(payload.data ?? []))
      .catch(() => setHistory([]));

    fetch('/api/chart')
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((payload: { data?: ChartItem[] }) => {
        const nextChart = payload.data ?? [];
        setChart(nextChart);
        const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date());
        if (nextChart.length && window.localStorage.getItem(HISTORY_KEY) !== date) {
          return fetch('/api/chart/history', { method: 'POST' })
            .then((response) => response.ok ? response.json() : Promise.reject())
            .then(() => window.localStorage.setItem(HISTORY_KEY, date))
            .then(loadHistory);
        }
        return loadHistory();
      })
      .catch(() => {
        setChart([]);
        setHistory([]);
      });
  }, []);

  const previousRanks = new Map((history[1]?.items ?? []).map((item) => [item.artist, item.rank]));
  const rankChange = (item: ChartItem) => {
    if (history.length < 2) return '—';
    const previous = previousRanks.get(item.artist);
    if (!previous) return 'NEW';
    const change = previous - item.rank;
    return change === 0 ? '—' : change > 0 ? `▲${change}` : `▼${Math.abs(change)}`;
  };

  return (
    <main className="min-h-screen pb-12">
      <PublicHeader />
      <div className="wrap">
        <Link href="/" className="text-sm font-bold text-default-500">{t('backToCalendar')}</Link>
        <div className="mb-10 mt-10">
          <h1 className="section-title">{t('charts')}</h1>
          <p className="mt-3 max-w-xl text-default-500">{t('exploreArtists')}</p>
        </div>
        <Card className="apple-card px-6">
          <Card.Content>
            {chart.map((item) => <div className="flex items-center gap-5 border-b border-divider py-5 last:border-0" key={item.artist}>
              <span className="w-8 text-sm font-black text-primary">{item.rank}</span>
              {item.artworkUrl ? <img className="h-16 w-16 shrink-0 rounded-2xl object-cover" src={item.artworkUrl} alt="" /> : <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-rose-400 text-sm font-black text-white">{item.artist.slice(0, 2)}</span>}
              <div className="min-w-0 flex-1"><strong className="block text-lg">{item.artist}</strong><span className="text-sm text-default-500">{item.title}</span></div>
              <span className={`shrink-0 text-xs font-black ${rankChange(item).startsWith('▲') ? 'text-success' : rankChange(item).startsWith('▼') ? 'text-danger' : 'text-default-400'}`}>{rankChange(item)}</span>
            </div>)}
            {!chart.length && <p className="py-10 text-center text-sm text-default-500">No chart data available.</p>}
          </Card.Content>
        </Card>
        <section className="mt-10" aria-labelledby="chart-history-title">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 id="chart-history-title" className="text-xl font-black">Chart history</h2>
              <p className="mt-1 text-sm text-default-500">Saved automatically when you view the chart.</p>
            </div>
          </div>
          {history.length > 0 ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{history.map((snapshot) => <Card className="apple-card" key={snapshot.date}><Card.Content className="p-4"><strong className="text-sm">{formatSnapshotDate(snapshot.date)}</strong><div className="mt-3 space-y-2">{snapshot.items.slice(0, 3).map((item) => <div className="flex items-center gap-2 text-sm" key={`${snapshot.date}-${item.artist}`}><span className="w-5 font-black text-primary">{item.rank}</span><span className="truncate font-semibold">{item.artist}</span><span className="ml-auto max-w-[45%] truncate text-xs text-default-500">{item.title}</span></div>)}</div></Card.Content></Card>)}</div> : <Card className="apple-card"><Card.Content className="p-5 text-sm text-default-500">No chart history yet. Open this page again after the chart changes to build a record.</Card.Content></Card>}
        </section>
        <Link className="mt-8 inline-block text-sm font-bold text-primary" href="/artists">{t('directory')}</Link>
      </div>
    </main>
  );
}
