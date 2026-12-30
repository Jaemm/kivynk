'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@heroui/react';
import { usePathname } from 'next/navigation';

type ChartItem = { rank: number; artist: string; title: string; album?: string; artworkUrl?: string; sourceUrl?: string };
const previewChart: ChartItem[] = [
  { rank: 1, artist: 'IVE', title: 'REBEL HEART' },
  { rank: 2, artist: 'G-DRAGON', title: 'HOME SWEET HOME' },
  { rank: 3, artist: 'aespa', title: 'Whiplash' },
  { rank: 4, artist: 'DAY6', title: 'HAPPY' },
];
const tones = ['from-violet-500 via-fuchsia-500 to-rose-400', 'from-slate-800 via-slate-700 to-amber-900', 'from-blue-600 via-sky-500 to-cyan-300', 'from-rose-500 via-orange-400 to-yellow-300', 'from-indigo-700 via-blue-600 to-purple-400', 'from-emerald-600 via-teal-500 to-cyan-300'];
const fallbackCards = [
  { tag: 'Release', title: 'IVE', detail: 'REBEL HEART · EP release', tone: tones[0], index: '1' },
  { tag: 'Schedule', title: 'aespa', detail: 'Whiplash · Album release', tone: tones[1], index: '2' },
  { tag: 'Release', title: 'DAY6', detail: 'HAPPY · Album release', tone: tones[2], index: '3' },
  { tag: 'Release', title: 'RIIZE', detail: 'Love 119 · Single release', tone: tones[3], index: '4' },
  { tag: 'Release', title: 'NMIXX', detail: 'Winter Special Album', tone: tones[4], index: '5' },
  { tag: 'Release', title: 'BABYMONSTER', detail: '2026-27 WORLD TOUR · 2026-12-23', tone: tones[5], index: '6' },
];
type FeedCard = typeof fallbackCards[number] & { image?: string; sourceUrl?: string };
type EventResult = { artist?: string; title?: string; type?: string; date?: string; source_url?: string };

export function HomeDashboard() {
  const pathname = usePathname();
  const [chart, setChart] = useState<ChartItem[]>(previewChart);
  const [chartOffset, setChartOffset] = useState(0);
  const [chartPaused, setChartPaused] = useState(false);
  const [feedCards, setFeedCards] = useState<FeedCard[]>(fallbackCards);
  const [nowOffset, setNowOffset] = useState(0);
  const [nowPaused, setNowPaused] = useState(false);

  useEffect(() => {
    fetch('/api/events').then((response) => response.ok ? response.json() : Promise.reject()).then(async (payload: { data?: EventResult[] }) => {
      const events = (payload.data ?? []).filter((event) => event.artist && event.title && event.date).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).slice(0, 30);
      const cards = await Promise.all(events.map(async (event, index) => {
        const match = event.source_url?.match(/\/(\d+)(?:\?|$)/);
        const artwork = match ? await fetch(`/api/itunes/artwork?id=${match[1]}`, { cache: 'no-store' }).then((response) => response.ok ? response.json() : null).catch(() => null) : null;
        return { tag: (event.type ?? 'Release').replace(' release', ''), title: event.artist as string, detail: `${event.title} · ${event.date}`, tone: tones[index % tones.length], index: String(index + 1), image: artwork?.artworkUrl ?? undefined, sourceUrl: artwork?.sourceUrl ?? event.source_url };
      }));
      if (cards.length) {
        setFeedCards(cards.slice(0, 6));
        const uniqueArtists = new Set<string>();
        const chartItems = cards.filter((card) => {
          const key = card.title.toLowerCase();
          if (uniqueArtists.has(key)) return false;
          uniqueArtists.add(key);
          return true;
        }).slice(0, 10).map((card, index) => ({
          rank: index + 1,
          artist: card.title,
          title: card.detail.split(' · ')[0],
          artworkUrl: card.image,
          sourceUrl: card.sourceUrl,
        }));
        if (chartItems.length) setChart(chartItems);
      }
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (nowPaused || feedCards.length < 2) return undefined;
    const timer = window.setInterval(() => setNowOffset((current) => (current + 1) % feedCards.length), 4200);
    return () => window.clearInterval(timer);
  }, [feedCards.length, nowPaused]);

  useEffect(() => {
    if (chartPaused || chart.length <= 4) return undefined;
    const timer = window.setInterval(() => setChartOffset((current) => (current + 1) % chart.length), 3200);
    return () => window.clearInterval(timer);
  }, [chart.length, chartPaused]);

  if (pathname !== '/' && pathname !== '/en' && pathname !== '/ko') return null;
  const visibleNowCards = [0, 1, 2].map((index) => feedCards[(nowOffset + index) % feedCards.length]);
  return <section className="home-dashboard wrap">
    <div className="home-dashboard-grid">
      <div><div className="dashboard-heading"><h1>THE K-POP CHART</h1><Link href="/charts">More</Link></div><Card className="dashboard-chart-card" onMouseEnter={() => setChartPaused(true)} onMouseLeave={() => setChartPaused(false)}><CardContent className="p-6 sm:p-7"><div className="dashboard-chart-top"><span>CURATED FROM DATABASE</span><span>TOP {Math.min(chart.length, 10)}</span></div><div className="dashboard-chart-viewport"><div className="dashboard-chart-list" style={{ transform: `translateY(-${chartOffset * 48}px)` }}>{chart.map((item) => <a className="dashboard-chart-row" href={item.sourceUrl ?? '/charts'} target={item.sourceUrl ? '_blank' : undefined} rel={item.sourceUrl ? 'noreferrer' : undefined} key={`${item.rank}-${item.artist}`}><span className="dashboard-cover">{item.artworkUrl ? <img src={item.artworkUrl} alt="" /> : item.artist.slice(0, 2)}</span><span className="dashboard-rank"><strong>{item.rank}</strong><small>DB</small></span><div className="dashboard-chart-copy"><strong>{item.artist}</strong><small>{item.title}</small></div><span className="dashboard-chart-score">TOP {item.rank}</span></a>)}</div></div></CardContent></Card></div>
      <div><div className="dashboard-heading"><h1>THE K-POP NOW</h1><Link href="/schedule">More</Link></div><div className="dashboard-now-grid" onMouseEnter={() => setNowPaused(true)} onMouseLeave={() => setNowPaused(false)}>{visibleNowCards.map((card, index) => <a href={card.sourceUrl ?? '/schedule'} target={card.sourceUrl ? '_blank' : undefined} rel={card.sourceUrl ? 'noreferrer' : undefined} className="dashboard-now-card" style={{ animationDelay: `${index * 70}ms` }} key={`${card.index}-${nowOffset}`}><small>{card.tag}</small><strong>{card.title}</strong><span className="dashboard-now-detail">{card.detail}</span>{card.image ? <img className="dashboard-now-art dashboard-now-image" src={card.image} alt={`${card.title} artwork`} /> : <span className={`dashboard-now-art bg-gradient-to-br ${card.tone}`}>{card.title.slice(0, 2).toUpperCase()}</span>}<span className="dashboard-now-credit">Provided courtesy of iTunes</span><b>{card.index}</b></a>)}</div></div>
    </div>
    <div className="dashboard-ad">COMEBACK NOTE <span>Track every K-pop moment in one place.</span></div>
    <div className="dashboard-upcoming-heading"><h2>Upcoming schedules</h2><Link href="/schedule">More</Link></div>
    <div className="dashboard-schedule-grid">{['IVE · REBEL HEART', 'aespa · Whiplash', 'DAY6 · HAPPY', 'RIIZE · Love 119', 'NMIXX · Winter Special'].map((item, index) => <Link href="/schedule" className={`dashboard-schedule-card${index === 1 ? ' today' : ''}`} key={item}><small>{['MON', 'TUE', 'WED', 'THU', 'FRI'][index]}</small><strong>{['29', '30', '31', '01', '02'][index]}</strong><span>{item}</span></Link>)}</div>
  </section>;
}
