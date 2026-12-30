import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import { LanguageProvider } from './components/language-provider';
import { PublicSidebar } from './components/public-sidebar';
import { HomeDashboard } from './components/home-dashboard';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'COMEBACK NOTE - K-pop calendar',
  description: 'Track K-pop comebacks, releases, concerts, and weekly charts in one calendar.',
  alternates: { languages: { en: '/en', ko: '/ko' } },
  robots: { index: true, follow: true },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'COMEBACK NOTE',
  description: 'An English K-pop calendar for comebacks, releases, concerts, and weekly charts.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={jakarta.variable}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} /><LanguageProvider><PublicSidebar /><div className="site-content"><HomeDashboard />{children}<footer className="border-t border-black/5 py-8"><div className="wrap flex flex-wrap items-center justify-between gap-4 text-sm text-default-500"><span>COMEBACK NOTE</span><nav className="flex flex-wrap items-center gap-4"><Link href="/about">About</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/contact">Contact</Link></nav></div></footer></div></LanguageProvider></body></html>;
}
