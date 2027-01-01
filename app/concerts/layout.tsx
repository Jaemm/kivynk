import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'K-pop concerts and fan events · Kivynk',
  description: 'Find upcoming K-pop concerts and fan events with dates, venues, and official source links.',
  keywords: ['Upcoming K-pop concerts', 'K-pop world tour dates'],
  alternates: { canonical: '/en/concerts' },
};

export default function ConcertsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
