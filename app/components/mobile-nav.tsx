'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from './language-provider';

type MobileIconName = 'home' | 'schedule' | 'artists' | 'concerts' | 'charts';

function MobileIcon({ name }: { name: MobileIconName }) {
  const paths = {
    home: <><path d="m4 10 8-6 8 6" /><path d="M5.5 9.5V20h13V9.5" /></>,
    schedule: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
    artists: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    concerts: <><path d="M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" /><path d="M7 6v12M17 6v12M3 10h4M17 10h4M3 14h4M17 14h4" /></>,
    charts: <><path d="M5 20V17M10 20V13M15 20V9M20 20V4" /><path d="M3 20h18" /></>,
  }[name];

  return <svg className="mobile-nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>;
}

export function MobileNav() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const items = [
    { href: '/', label: 'Home', icon: 'home' as const, active: pathname === '/' || pathname === '/en' || pathname === '/ko' },
    { href: '/schedule', label: 'Calendar', icon: 'schedule' as const, active: pathname === '/schedule' || pathname.endsWith('/schedule') },
    { href: '/artists', label: 'Artists', icon: 'artists' as const, active: pathname.includes('/artists') },
    { href: '/concerts', label: 'Concerts', icon: 'concerts' as const, active: pathname.includes('/concerts') },
    { href: '/charts', label: 'Charts', icon: 'charts' as const, active: pathname === '/charts' || pathname.endsWith('/charts') },
  ];
  return <nav className="mobile-nav md:hidden" aria-label="Mobile navigation">{items.map((item) => <Link href={item.href} key={item.href} className={`mobile-nav-item${item.active ? ' mobile-nav-item-active' : ''}`} aria-current={item.active ? 'page' : undefined}><MobileIcon name={item.icon} /><span>{item.label}</span></Link>)}</nav>;
}
