import type { Metadata } from 'next';
import { ChartContent } from './chart-content';

export const metadata: Metadata = {
  title: 'K-pop weekly chart · COMEBACK NOTE',
  description: 'Explore this week\'s K-pop release chart and discover the artists leading the conversation.',
};

export default function ChartsPage() {
  return <ChartContent />;
}
