'use client';

import Link from 'next/link';
import { CurrentTime } from './current-time';
import { LanguageSwitcher } from './language-switcher';
import { useLanguage } from './language-provider';

export function PublicHeader() {
  const { t } = useLanguage();
  return <header className="apple-glass mb-10"><div className="wrap flex h-16 items-center justify-between gap-4"><Link href="/" className="shrink-0 text-xs font-black tracking-[.15em]">C<span className="text-primary">/</span>N COMEBACK NOTE</Link><nav className="hidden items-center gap-6 md:flex"><Link href="/schedule" className="text-sm font-semibold">{t('releaseCalendar')}</Link><Link href="/charts" className="text-sm font-semibold text-default-500">{t('charts')}</Link><Link href="/artists" className="text-sm font-semibold text-default-500">{t('directory')}</Link></nav><div className="flex shrink-0 items-center gap-2"><CurrentTime /><LanguageSwitcher /></div></div></header>;
}
