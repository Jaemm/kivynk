import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage } from '../components/info-page';

export const metadata: Metadata = { title: 'Contact · COMEBACK NOTE', description: 'Contact the COMEBACK NOTE team.' };

export default function ContactPage() {
  return <InfoPage kind="contact" />;
}
