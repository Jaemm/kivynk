'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CurrentTime } from './current-time';
import { useLanguage } from './language-provider';

export function PublicSidebar() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const links = [
    { href: '/', label: 'Home', icon: '⌂' },
    { href: '/artists', label: t('directory'), icon: '☆' },
    { href: '/schedule', label: t('releaseCalendar'), icon: '□' },
    { href: '/charts', label: t('charts'), icon: '♫' },
  ];
  return (
    <aside className="public-sidebar" aria-label="Primary navigation">
      <Link href="/" className="sidebar-logo"><span>THE</span><span>KPOP</span></Link>
      <nav className="sidebar-links">
        {links.map((link) => {
          const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
          return <Link href={link.href} className={`sidebar-link${active ? ' sidebar-link-active' : ''}`} aria-current={active ? 'page' : undefined} key={link.href}><span>{link.icon}</span><span>{link.label}</span></Link>;
        })}
      </nav>
      <div className="sidebar-bottom">
        <CurrentTime />
      </div>
    </aside>
  );
}
