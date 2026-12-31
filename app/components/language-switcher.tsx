'use client';

import { Button } from '@heroui/react';
import { useLanguage } from './language-provider';

export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();
  const switchLanguage = () => {
    const next = locale === 'en' ? 'ko' : 'en';
    setLocale(next);
    const pathname = window.location.pathname.replace(/^\/(en|ko)(?=\/|$)/, '') || '/';
    window.location.assign(`/${next}${pathname === '/' ? '' : pathname}`);
  };
  return <Button aria-label="Change language" className="language-switcher button-stable w-[72px] rounded-full border border-black/5 bg-white/75 px-3 text-[10px] font-bold shadow-sm backdrop-blur-md" size="sm" onPress={switchLanguage}>{locale === 'en' ? 'Korean' : 'English'}</Button>;
}
