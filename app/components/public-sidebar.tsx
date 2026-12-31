'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from './language-provider';

type NavIconName = 'home' | 'directory' | 'schedule' | 'concerts' | 'charts';

function NavIcon({ name }: { name: NavIconName }) {
  const paths = {
    home: <><path d="m4 10 8-6 8 6" /><path d="M5.5 9.5V20h13V9.5" /></>,
    directory: <><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></>,
    schedule: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
    concerts: <><path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z" /><path d="m8 10 4 2.3 4-2.3M12 12.3V17" /></>,
    charts: <><path d="M9 18V5l10-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="16" cy="16" r="3" /></>,
  }[name];

  return <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>;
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
