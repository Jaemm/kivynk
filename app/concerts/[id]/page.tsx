import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Card } from '@heroui/react';
import { db } from '../../lib/db';

type ConcertRow = { kopis_id: string; title: string; event_kind: 'concert' | 'fan-event' | 'other'; start_date: string; end_date: string | null; venue: string | null; city: string | null; poster_url: string | null; source_url: string };
const formatDate = (value: string) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T00:00:00`));

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const result = await db.query<{ title: string }>({ text: 'SELECT title FROM kopis_events WHERE kopis_id = $1 LIMIT 1', values: [id] });
  const title = result.rows[0]?.title;
  if (!title) return { title: 'Concert not found · Kivynk', robots: { index: false, follow: false } };
  return {
    title: `${title} · Kivynk`,
    description: `${title} concert and fan event details, dates, venue, and official KOPIS source.` ,
    keywords: ['Upcoming K-pop concerts', 'K-pop world tour dates'],
    alternates: { canonical: `/en/concerts/${id}` },
  };
}

export default async function ConcertDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await db.query<ConcertRow>({ text: `SELECT kopis_id, title, event_kind, start_date::text, end_date::text, venue, city, poster_url, source_url FROM kopis_events WHERE kopis_id = $1 LIMIT 1`, values: [id] });
  const event = result.rows[0];
  if (!event) notFound();
  const location = formatKopisLocation(event.venue, event.city);
  return <main className="min-h-screen py-10"><div className="wrap"><Link href="/concerts" className="text-sm font-bold text-default-500">← Back to concerts</Link><div className="concert-detail-layout"><div className="concert-detail-poster">{event.poster_url ? <img src={event.poster_url.replace(/^http:/, 'https:')} alt="" /> : <span>Kivynk</span>}</div><div className="concert-detail-copy"><span className="concert-kind">{event.event_kind === 'fan-event' ? 'FAN EVENT' : 'CONCERT'}</span><h1 className="section-title">{event.title}</h1><p className="concert-detail-intro">A K-pop performance listing curated from the public KOPIS database.</p><Card className="apple-card concert-detail-meta"><div><small>DATE</small><strong>{formatDate(event.start_date)}{event.end_date && event.end_date !== event.start_date ? ` — ${formatDate(event.end_date)}` : ''}</strong></div><div><small>VENUE</small><strong>{location}</strong></div><div><small>SOURCE</small><strong>KOPIS public listing</strong></div></Card><a href={event.source_url} target="_blank" rel="noreferrer" className="button mt-6 bg-primary text-white">View official details on KOPIS ↗</a></div></div></div></main>;
}

function formatKopisLocation(venue?: string | null, city?: string | null) {
  const venues: Record<string, string> = { '고척스카이돔': 'Gocheok Sky Dome', '잠실실내체육관': 'Jamsil Indoor Stadium', 'KSPO DOME': 'KSPO Dome', '올림픽공원': 'Olympic Park' };
  const cities: Record<string, string> = { '서울특별시': 'Seoul', '부산광역시': 'Busan', '인천광역시': 'Incheon', '대구광역시': 'Daegu', '대전광역시': 'Daejeon', '광주광역시': 'Gwangju', '울산광역시': 'Ulsan', '세종특별자치시': 'Sejong', '경기도': 'Gyeonggi-do', '강원특별자치도': 'Gangwon-do', '충청북도': 'North Chungcheong', '충청남도': 'South Chungcheong', '전라북도': 'North Jeolla', '전라남도': 'South Jeolla', '경상북도': 'North Gyeongsang', '경상남도': 'South Gyeongsang', '제주특별자치도': 'Jeju' };
  const translatedVenue = venue ? Object.entries(venues).find(([key]) => venue.includes(key))?.[1] : undefined;
  const translatedCity = city ? Object.entries(cities).find(([key]) => city.includes(key))?.[1] : undefined;
  return [translatedVenue, translatedCity].filter(Boolean).join(' · ') || 'Venue details available on KOPIS';
}
