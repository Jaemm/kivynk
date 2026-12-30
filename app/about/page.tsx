import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage } from '../components/info-page';

export const metadata: Metadata = { title: 'About COMEBACK NOTE', description: 'Learn about COMEBACK NOTE, an English K-pop release and event calendar.' };

export default function AboutPage() {
  return <InfoPage kind="about" />;
}
