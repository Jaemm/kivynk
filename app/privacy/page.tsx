import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage } from '../components/info-page';

export const metadata: Metadata = { title: 'Privacy Policy · COMEBACK NOTE', description: 'Privacy Policy for COMEBACK NOTE.' };

export default function PrivacyPage() {
  return <InfoPage kind="privacy" />;
}
