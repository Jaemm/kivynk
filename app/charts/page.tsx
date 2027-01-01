import type { Metadata } from 'next';
import { ChartContent } from './chart-content';

export const metadata: Metadata = {
  title: 'K-pop weekly chart · Kivynk',
  description: 'Explore this week\'s K-pop release chart and discover the artists leading the conversation.',
  keywords: ['K-pop release schedule', 'K-pop comeback calendar 2027'],
};

export default function ChartsPage() {
  return <ChartContent />;
}
