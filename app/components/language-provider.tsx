'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { translations, type Locale, type TranslationKey } from '../lib/i18n';

type LanguageContextValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (key: TranslationKey) => string; months: readonly string[] };
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const routeLocale: Locale = pathname.startsWith('/ko') ? 'ko' : 'en';
  const [locale, setLocaleState] = useState<Locale>('en');
  useEffect(() => {
    setLocaleState(routeLocale);
    document.documentElement.lang = routeLocale;
  }, [routeLocale]);
  useEffect(() => {
    if (routeLocale !== 'en') return;
    const saved = window.localStorage.getItem('comeback-note-locale');
    const cookie = document.cookie.match(/(?:^|; )comeback-note-locale=(en|ko)/)?.[1];
    if (saved === 'en' || cookie === 'en') {
      setLocaleState('en');
      document.documentElement.lang = 'en';
    }
  }, [routeLocale]);
  const setLocale = (next: Locale) => {
    if (next !== routeLocale) return;
    setLocaleState(next);
    window.localStorage.setItem('comeback-note-locale', next);
    document.cookie = `comeback-note-locale=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
  };
  const value = useMemo(() => ({ locale, setLocale, t: (key: TranslationKey) => translations[locale][key], months: translations[locale].months }), [locale]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider');
  return value;
}
