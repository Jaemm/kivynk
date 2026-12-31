'use client';

import Link from 'next/link';
import { useLanguage } from './language-provider';

export function MobileNav() {
  const { t } = useLanguage();
  return <nav className="mobile-nav md:hidden" aria-label="Mobile navigation"><Link href="/" className="mobile-nav-item"><span className="mobile-nav-icon">⌂</span><span>Kivynk</span></Link><Link href="/schedule" className="mobile-nav-item"><span className="mobile-nav-icon">▦</span><span>{t('releaseCalendar')}</span></Link><Link href="/artists" className="mobile-nav-item"><span className="mobile-nav-icon">●</span><span>{t('directory')}</span></Link><Link href="/charts" className="mobile-nav-item"><span className="mobile-nav-icon">↗</span><span>{t('charts')}</span></Link></nav>;
}
