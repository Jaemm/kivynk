'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { Card, CardContent } from '@heroui/react';
import { usePathname } from 'next/navigation';
import { AdSlot } from './ad-slot';

type ChartItem = { rank: number; artist: string; title: string; album?: string; artworkUrl?: string; sourceUrl?: string };
const tones = ['from-violet-500 via-fuchsia-500 to-rose-400', 'from-slate-800 via-slate-700 to-amber-900', 'from-blue-600 via-sky-500 to-cyan-300', 'from-rose-500 via-orange-400 to-yellow-300', 'from-indigo-700 via-blue-600 to-purple-400', 'from-emerald-600 via-teal-500 to-cyan-300'];
const fallbackCards = [
  { tag: 'Release', title: 'IVE', detail: 'REBEL HEART · EP release', tone: tones[0], index: '1' },
  { tag: 'Schedule', title: 'aespa', detail: 'Whiplash · Album release', tone: tones[1], index: '2' },
  { tag: 'Release', title: 'DAY6', detail: 'HAPPY · Album release', tone: tones[2], index: '3' },
  { tag: 'Release', title: 'RIIZE', detail: 'Love 119 · Single release', tone: tones[3], index: '4' },
  { tag: 'Release', title: 'NMIXX', detail: 'Winter Special Album', tone: tones[4], index: '5' },
  { tag: 'Release', title: 'BABYMONSTER', detail: '2026-27 WORLD TOUR · 2026-12-23', tone: tones[5], index: '6' },
];
type FeedCard = { tag: string; title: string; detail: string; tone: string; index: string; image?: string; sourceUrl?: string };
type EventResult = { artist?: string; title?: string; type?: string; date?: string; end_date?: string; source_url?: string; artwork_url?: string; artwork_source_url?: string };
type ScheduleDay = { date: string; events: EventResult[] };
type KopisEvent = { kopis_id: string; title: string; event_kind: 'concert' | 'fan-event' | 'other'; start_date: string; end_date?: string; venue?: string; city?: string; poster_url?: string; source_url?: string };
type PopularVideo = { videoId: string; title: string; channelTitle: string; thumbnailUrl: string | null; watchUrl: string; viewCount: number };
const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const advanceOffset = (current: number, length: number, pageSize: number) => current + pageSize >= length ? 0 : current + pageSize;

function useVisibleItemCount(ref: RefObject<HTMLElement | null>, direction: 'horizontal' | 'vertical', fallback: number, refreshKey = 0) {
  const [count, setCount] = useState(fallback);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => {
      const firstItem = element.firstElementChild as HTMLElement | null;
      if (!firstItem) return;
      const style = window.getComputedStyle(element);
      const gap = Number.parseFloat(direction === 'horizontal' ? style.columnGap : style.rowGap) || 0;
      const itemSize = direction === 'horizontal' ? firstItem.getBoundingClientRect().width : firstItem.getBoundingClientRect().height;
      const containerSize = direction === 'horizontal' ? element.clientWidth : element.clientHeight;
      if (itemSize > 0 && containerSize > 0) setCount(Math.max(1, Math.floor((containerSize + gap) / (itemSize + gap))));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [direction, ref, refreshKey]);

  return count;
}

export function HomeDashboard() {
  const pathname = usePathname();
  const [chart, setChart] = useState<ChartItem[]>([]);
  const [chartOffset, setChartOffset] = useState(0);
  const [chartPaused, setChartPaused] = useState(false);
  const [feedCards, setFeedCards] = useState<FeedCard[]>([]);
  const [releaseScheduleDays, setScheduleDays] = useState<ScheduleDay[]>([]);
  const [nowOffset, setNowOffset] = useState(0);
  const [nowPaused, setNowPaused] = useState(false);
  const [kopisEvents, setKopisEvents] = useState<KopisEvent[]>([]);
  const [kopisOffset, setKopisOffset] = useState(0);
  const [kopisPaused, setKopisPaused] = useState(false);
  const [popularVideos, setPopularVideos] = useState<PopularVideo[]>([]);
  const [videoOffset, setVideoOffset] = useState(0);
  const [videoPaused, setVideoPaused] = useState(false);
  const chartViewportRef = useRef<HTMLDivElement>(null);
  const nowGridRef = useRef<HTMLDivElement>(null);
  const kopisGridRef = useRef<HTMLDivElement>(null);
  const videoGridRef = useRef<HTMLDivElement>(null);
  const chartPageSize = useVisibleItemCount(chartViewportRef, 'vertical', 4, chart.length);
  const nowPageSize = useVisibleItemCount(nowGridRef, 'horizontal', 3, feedCards.length);
  const kopisPageSize = useVisibleItemCount(kopisGridRef, 'horizontal', 4, kopisEvents.length);
  const videoPageSize = useVisibleItemCount(videoGridRef, 'horizontal', 4, popularVideos.length);

  useEffect(() => {
    fetch('/api/events').then((response) => response.ok ? response.json() : Promise.reject()).then((payload: { data?: EventResult[] }) => {
      const allEvents = (payload.data ?? []).filter((event) => event.artist && event.title && event.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dateKeys = Array.from({ length: 4 }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() + index);
        return localDateKey(date);
      });
      setScheduleDays(dateKeys.map((date) => ({ date, events: allEvents.filter((event) => event.date === date) })));
      const events = allEvents.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).slice(0, 30);
      const cards = events.map((event, index) => {
        return { tag: (event.type ?? 'Release').replace(' release', ''), title: event.artist as string, detail: `${event.title} · ${event.date}`, tone: tones[index % tones.length], index: String(index + 1), image: event.artwork_url, sourceUrl: event.artwork_source_url ?? event.source_url };
      });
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
      }
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    fetch('/api/chart').then((response) => response.ok ? response.json() : Promise.reject()).then((payload: { data?: ChartItem[] }) => setChart(payload.data ?? [])).catch(() => setChart([]));
  }, []);

  useEffect(() => {
    fetch('/api/kopis/events').then((response) => response.ok ? response.json() : Promise.reject()).then((payload: { data?: KopisEvent[] }) => {
      const today = localDateKey(new Date());
      const relevant = (payload.data ?? []).filter((event) => (event.event_kind === 'concert' || event.event_kind === 'fan-event') && (event.end_date ?? event.start_date) >= today);
      setKopisEvents(relevant);
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    fetch('/api/youtube/popular').then((response) => response.ok ? response.json() : Promise.reject()).then((payload: { data?: PopularVideo[] }) => setPopularVideos(payload.data ?? [])).catch(() => setPopularVideos([]));
  }, []);

  useEffect(() => {
    if (nowPaused || feedCards.length < 2) return undefined;
    const timer = window.setInterval(() => setNowOffset((current) => advanceOffset(current, feedCards.length, nowPageSize)), 4200);
    return () => window.clearInterval(timer);
  }, [feedCards.length, nowPageSize, nowPaused]);

  useEffect(() => {
    if (chartPaused || chart.length <= 4) return undefined;
    const timer = window.setInterval(() => setChartOffset((current) => advanceOffset(current, chart.length, chartPageSize)), 3200);
    return () => window.clearInterval(timer);
  }, [chart.length, chartPageSize, chartPaused]);

  useEffect(() => {
    if (kopisPaused || kopisEvents.length <= 4) return undefined;
    const timer = window.setInterval(() => setKopisOffset((current) => advanceOffset(current, kopisEvents.length, kopisPageSize)), 4200);
    return () => window.clearInterval(timer);
  }, [kopisEvents.length, kopisPageSize, kopisPaused]);

  useEffect(() => {
    if (videoPaused || popularVideos.length <= 4) return undefined;
    const timer = window.setInterval(() => setVideoOffset((current) => advanceOffset(current, popularVideos.length, videoPageSize)), 4200);
    return () => window.clearInterval(timer);
  }, [popularVideos.length, videoPageSize, videoPaused]);

  if (pathname !== '/' && pathname !== '/en' && pathname !== '/ko') return null;
  const visibleNowCards = feedCards.length ? Array.from({ length: Math.min(nowPageSize, feedCards.length) }, (_, index) => feedCards[(nowOffset + index) % feedCards.length]) : [];
  const visibleKopisEvents = Array.from({ length: Math.min(kopisPageSize, kopisEvents.length) }, (_, index) => kopisEvents[(kopisOffset + index) % kopisEvents.length]).filter(Boolean);
  const visiblePopularVideos = Array.from({ length: Math.min(videoPageSize, popularVideos.length) }, (_, index) => popularVideos[(videoOffset + index) % popularVideos.length]).filter(Boolean);
  const upcomingDays = releaseScheduleDays.map((day) => ({
    ...day,
    events: [...day.events, ...kopisEvents.filter((event) => event.start_date === day.date).map((event) => ({
      artist: event.title,
      title: event.title,
      type: event.event_kind === 'fan-event' ? 'Fan event' : 'Concert',
      date: event.start_date,
    }))],
  }));
  const scheduleDays = upcomingDays;
  return <section className="home-dashboard wrap">
    <Link href="/" className="home-brand" aria-label="Kivynk home">
      <svg viewBox="0 0 88 88" role="img" aria-hidden="true">
        <circle cx="44" cy="44" r="41" fill="#171719" />
        <circle cx="44" cy="44" r="34" fill="none" stroke="#3a3a3e" strokeWidth="1" />
        <circle cx="44" cy="44" r="27" fill="none" stroke="#303034" strokeWidth="1" />
        <circle cx="44" cy="44" r="20" fill="#ff2d55" />
        <circle cx="44" cy="44" r="4" fill="#171719" />
        <path d="M16 25c15-9 34-10 55-2" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="2" opacity=".35" />
        <text x="44" y="48" fill="#fff" fontFamily="var(--font-brico), sans-serif" fontSize="15" fontWeight="900" letterSpacing="-.5" textAnchor="middle">Kivynk</text>
      </svg>
      <span>Kivynk</span>
    </Link>
    <div className="home-dashboard-grid">
      <div><div className="dashboard-heading"><h1>Release chart</h1><Link href="/charts">View all</Link></div><Card className="dashboard-chart-card" onMouseEnter={() => setChartPaused(true)} onMouseLeave={() => setChartPaused(false)}><CardContent className="p-6 sm:p-7"><div className="dashboard-chart-top"><span>CURATED FROM DATABASE</span><span>TOP {Math.min(chart.length, 10)}</span></div><div className="dashboard-chart-viewport" ref={chartViewportRef}><div className="dashboard-chart-list" style={{ transform: `translateY(-${chartOffset * 48}px)` }}>{chart.map((item) => <a className="dashboard-chart-row" href={item.sourceUrl ?? '/charts'} target={item.sourceUrl ? '_blank' : undefined} rel={item.sourceUrl ? 'noreferrer' : undefined} key={`${item.rank}-${item.artist}`}><span className="dashboard-cover">{item.artworkUrl ? <img src={item.artworkUrl} alt="" /> : item.artist.slice(0, 2)}</span><span className="dashboard-rank"><strong>{item.rank}</strong><small>DB</small></span><div className="dashboard-chart-copy"><strong>{item.artist}</strong><small>{item.title}</small></div><span className="dashboard-chart-score">TOP {item.rank}</span></a>)}</div></div></CardContent></Card></div>
      <div><div className="dashboard-heading"><h2>What's new</h2><Link href="/schedule">View all</Link></div><div className="dashboard-now-grid" ref={nowGridRef} onMouseEnter={() => setNowPaused(true)} onMouseLeave={() => setNowPaused(false)}>{visibleNowCards.map((card, index) => <a href={card.sourceUrl ?? '/schedule'} target={card.sourceUrl ? '_blank' : undefined} rel={card.sourceUrl ? 'noreferrer' : undefined} className="dashboard-now-card" style={{ animationDelay: `${index * 70}ms` }} key={`${card.index}-${nowOffset}`}><small>{card.tag}</small><strong>{card.title}</strong><span className="dashboard-now-detail">{card.detail}</span>{card.image ? <img className="dashboard-now-art dashboard-now-image" src={card.image} alt={`${card.title} artwork`} /> : <span className={`dashboard-now-art bg-gradient-to-br ${card.tone}`}>{card.title.slice(0, 2).toUpperCase()}</span>}<span className="dashboard-now-credit">Provided courtesy of iTunes</span><b>{card.index}</b></a>)}</div></div>
    </div>
    {popularVideos.length ? <div className="dashboard-youtube-section" onMouseEnter={() => setVideoPaused(true)} onMouseLeave={() => setVideoPaused(false)}><div className="dashboard-heading"><h2>Latest K-pop</h2><a href="https://www.youtube.com" target="_blank" rel="noreferrer">View all</a></div><div className="dashboard-now-grid" ref={videoGridRef}>{visiblePopularVideos.map((video, index) => <a href={video.watchUrl} target="_blank" rel="noreferrer" className="dashboard-now-card dashboard-kopis-slide-in" style={{ animationDelay: `${index * 70}ms` }} key={`${video.videoId}-${videoOffset}`}><small>Official upload</small><strong>{video.channelTitle}</strong><span className="dashboard-now-detail">{video.title}</span>{video.thumbnailUrl ? <img className="dashboard-now-art dashboard-now-image" src={video.thumbnailUrl} alt={`${video.channelTitle} official upload`} /> : <span className="dashboard-now-art bg-gradient-to-br from-red-500 to-rose-700">YT</span>}<span className="dashboard-now-credit">{video.viewCount.toLocaleString('en-US')} views</span><b>{(videoOffset + index) % popularVideos.length + 1}</b></a>)}</div></div> : null}
    <div className="dashboard-upcoming-heading"><h2>Upcoming schedules</h2><Link href="/schedule">View all</Link></div>
    <div className="dashboard-schedule-grid">{scheduleDays.map((day) => { const date = new Date(`${day.date}T00:00:00`); const isToday = day.date === localDateKey(new Date()); return <Link href="/schedule" className={`dashboard-schedule-card${isToday ? ' today' : ''}`} key={day.date}><small>{date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}{isToday ? ' · TODAY' : ''}</small><strong>{date.getDate().toString().padStart(2, '0')}</strong>{day.events.length ? <div className="dashboard-schedule-events">{day.events.map((event) => <div className="dashboard-schedule-event" key={`${event.artist}-${event.title}-${event.date}`}><em>{event.type ?? 'Release'}</em><b>{event.artist}</b></div>)}</div> : <span className="dashboard-schedule-empty">No releases</span>}</Link>; })}</div>
    {kopisEvents.length ? <div className="dashboard-kopis-section" onMouseEnter={() => setKopisPaused(true)} onMouseLeave={() => setKopisPaused(false)}><div className="dashboard-upcoming-heading"><h2>Concerts &amp; fan events</h2><Link href="/concerts">View all</Link></div><div className="dashboard-kopis-grid" ref={kopisGridRef}>{visibleKopisEvents.map((event, index) => <a href={`/concerts/${event.kopis_id}`} className="dashboard-kopis-card dashboard-kopis-slide-in" style={{ animationDelay: `${index * 70}ms` }} key={`${event.title}-${event.start_date}-${kopisOffset}`}>{event.poster_url ? <img src={event.poster_url.replace(/^http:/, 'https:')} alt="" /> : <span className="dashboard-kopis-fallback">Kivynk</span>}<div><small>{event.event_kind === 'fan-event' ? 'Fan event' : event.event_kind === 'concert' ? 'Concert' : 'Performance'}</small><strong>{event.title}</strong><span>{event.start_date}{event.end_date && event.end_date !== event.start_date ? ` — ${event.end_date}` : ''}</span><em>{formatKopisLocation(event.venue, event.city)}</em></div></a>)}</div></div> : null}
  </section>;
}

function formatKopisLocation(venue?: string, city?: string) {
  const venues: Record<string, string> = { '고척스카이돔': 'Gocheok Sky Dome', '잠실실내체육관': 'Jamsil Indoor Stadium', 'KSPO DOME': 'KSPO Dome', '올림픽공원': 'Olympic Park' };
  const cities: Record<string, string> = { '서울특별시': 'Seoul', '부산광역시': 'Busan', '인천광역시': 'Incheon', '대구광역시': 'Daegu', '대전광역시': 'Daejeon', '광주광역시': 'Gwangju', '울산광역시': 'Ulsan', '세종특별자치시': 'Sejong', '경기도': 'Gyeonggi-do', '강원특별자치도': 'Gangwon-do', '충청북도': 'North Chungcheong', '충청남도': 'South Chungcheong', '전라북도': 'North Jeolla', '전라남도': 'South Jeolla', '경상북도': 'North Gyeongsang', '경상남도': 'South Gyeongsang', '제주특별자치도': 'Jeju' };
  const translatedVenue = venue ? Object.entries(venues).find(([key]) => venue.includes(key))?.[1] : undefined;
  const translatedCity = city ? Object.entries(cities).find(([key]) => city.includes(key))?.[1] : undefined;
  return [translatedVenue, translatedCity].filter(Boolean).join(' · ') || 'Venue details available on KOPIS';
}
