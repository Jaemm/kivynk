'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from './language-provider';

type NavIconName = 'home' | 'directory' | 'schedule' | 'concerts' | 'charts';

function NavIcon({ name }: { name: NavIconName }) {
  const paths = {
    home: <><path d="m4 10 8-6 8 6" /><path d="M5.5 9.5V20h13V9.5" /></>,
    directory: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    schedule: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
    concerts: <><path d="M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" /><path d="M7 6v12M17 6v12M3 10h4M17 10h4M3 14h4M17 14h4" /></>,
    charts: <><path d="M5 20V17M10 20V13M15 20V9M20 20V4" /><path d="M3 20h18" /></>,
  }[name];

  return <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>;
}

export function PublicSidebar() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const links = [
    { href: '/', label: 'Home', icon: 'home' as const },
    { href: '/artists', label: t('directory'), icon: 'directory' as const },
    { href: '/schedule', label: t('releaseCalendar'), icon: 'schedule' as const },
    { href: '/concerts', label: 'Concerts', icon: 'concerts' as const },
    { href: '/charts', label: t('charts'), icon: 'charts' as const },
  ];

  return (
    <aside className="public-sidebar" aria-label="Primary navigation">
      <Link href="/" className="sidebar-logo" aria-label="Kivynk">
        <svg viewBox="0 0 88 88" role="img" aria-hidden="true">
          <circle cx="44" cy="44" r="41" fill="#171719" />
          <circle cx="44" cy="44" r="34" fill="none" stroke="#3a3a3e" strokeWidth="1" />
          <circle cx="44" cy="44" r="27" fill="none" stroke="#303034" strokeWidth="1" />
          <circle cx="44" cy="44" r="20" fill="#ff2d55" />
          <circle cx="44" cy="44" r="4" fill="#171719" />
          <path d="M16 25c15-9 34-10 55-2" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="2" opacity=".35" />
          <text x="44" y="48" fill="#fff" fontFamily="var(--font-brico), sans-serif" fontSize="15" fontWeight="900" letterSpacing="-.5" textAnchor="middle">Kivynk</text>
        </svg>
      </Link>
      <nav className="sidebar-links">
        {links.map((link) => {
          const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
          return <Link href={link.href} className={`sidebar-link${active ? ' sidebar-link-active' : ''}`} aria-current={active ? 'page' : undefined} key={link.href}><span className="sidebar-icon-wrap"><NavIcon name={link.icon} /></span><span>{link.label}</span></Link>;
        })}
      </nav>
    </aside>
  );
}
