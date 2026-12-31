'use client';

import Link from 'next/link';
import { useLanguage } from './language-provider';

type MobileIconName = 'home' | 'schedule' | 'artists' | 'charts';

function MobileIcon({ name }: { name: MobileIconName }) {
  const paths = {
    home: <><path d="m4 10 8-6 8 6" /><path d="M5.5 9.5V20h13V9.5" /></>,
    schedule: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
    artists: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    charts: <><path d="M9 18V5l10-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="16" cy="16" r="3" /></>,
  }[name];

  return <svg className="mobile-nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>;
}

export function MobileNav() {
  const { t } = useLanguage();
  return <nav className="mobile-nav md:hidden" aria-label="Mobile navigation"><Link href="/" className="mobile-nav-item"><MobileIcon name="home" /><span>Home</span></Link><Link href="/schedule" className="mobile-nav-item"><MobileIcon name="schedule" /><span>{t('releaseCalendar')}</span></Link><Link href="/artists" className="mobile-nav-item"><MobileIcon name="artists" /><span>{t('directory')}</span></Link><Link href="/charts" className="mobile-nav-item"><MobileIcon name="charts" /><span>{t('charts')}</span></Link></nav>;
}
