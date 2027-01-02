import type { Metadata } from 'next';
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import { LanguageProvider } from './components/language-provider';
import { PublicSidebar } from './components/public-sidebar';
import { AdSlot } from './components/ad-slot';
import { MobileNav } from './components/mobile-nav';
import { HomeDashboard } from './components/home-dashboard';

const brico = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-brico', display: 'swap', weight: ['400', '500', '600', '700', '800'] });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap', weight: ['400', '500', '600', '700', '800'] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://kivynk.com'),
  title: 'Kivynk - K-pop calendar',
  description: 'Track K-pop comebacks, releases, concerts, and weekly charts in one calendar.',
  keywords: ['K-pop comeback calendar 2027', 'Upcoming K-pop concerts', 'K-pop release schedule', 'aespa comeback schedule', 'K-pop world tour dates'],
  openGraph: {
    title: 'Kivynk - K-pop calendar',
    description: 'Track K-pop comebacks, releases, concerts, and weekly charts in one calendar.',
    url: 'https://kivynk.com',
    siteName: 'Kivynk',
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Kivynk - K-pop calendar' }],
  },
  twitter: { card: 'summary_large_image', title: 'Kivynk - K-pop calendar', description: 'Track K-pop comebacks, releases, concerts, and weekly charts in one calendar.', images: ['/opengraph-image'] },
  alternates: { canonical: '/en', languages: { en: '/en', ko: '/ko' } },
  robots: { index: true, follow: true },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Kivynk',
  description: 'An English K-pop calendar for comebacks, releases, concerts, and weekly charts.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3764789104653135" crossOrigin="anonymous" /></head><body className={`${brico.variable} ${jakarta.variable}`}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} /><LanguageProvider><PublicSidebar /><div className="site-content"><HomeDashboard />{children}<footer className="border-t border-black/5 py-8"><div className="wrap"><AdSlot slot="footer-leaderboard" /></div><div className="wrap flex flex-wrap items-center justify-between gap-4 text-sm text-default-500"><span>Kivynk</span><nav className="flex flex-wrap items-center gap-4"><Link href="/about">About</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/contact">Contact</Link></nav></div></footer></div><MobileNav /></LanguageProvider></body></html>;
}
