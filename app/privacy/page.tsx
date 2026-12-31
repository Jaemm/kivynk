import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage } from '../components/info-page';

export const metadata: Metadata = { title: 'Privacy Policy · Kivynk', description: 'Privacy Policy for Kivynk.' };

export default function PrivacyPage() {
  return <InfoPage kind="privacy" />;
}
