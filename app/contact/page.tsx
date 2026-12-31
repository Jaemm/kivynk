import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage } from '../components/info-page';

export const metadata: Metadata = { title: 'Contact · Kivynk', description: 'Contact the Kivynk team.' };

export default function ContactPage() {
  return <InfoPage kind="contact" />;
}
