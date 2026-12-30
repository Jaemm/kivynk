'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { translations, type Locale, type TranslationKey } from '../lib/i18n';

type LanguageContextValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (key: TranslationKey) => string; months: readonly string[] };
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');
  useEffect(() => {
    const saved = window.localStorage.getItem('comeback-note-locale');
    const cookie = document.cookie.match(/(?:^|; )comeback-note-locale=(en|ko)/)?.[1];
    const nextLocale = saved === 'en' || saved === 'ko' ? saved : cookie;
    if (nextLocale === 'en' || nextLocale === 'ko') {
      setLocaleState(nextLocale);
      document.documentElement.lang = nextLocale;
    }
  }, []);
  const setLocale = (next: Locale) => {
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
