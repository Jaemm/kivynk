import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage } from '../components/info-page';

export const metadata: Metadata = { title: 'Terms of Use · Kivynk', description: 'Terms of Use for Kivynk.' };

export default function TermsPage() {
  return <InfoPage kind="terms" />;
}
