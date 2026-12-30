'use client';

import Link from 'next/link';
import { useLanguage } from '../components/language-provider';

export function ArtistsPageHeader() {
  const { t } = useLanguage();
  return <><Link href="/" className="text-sm font-bold text-default-500">{t('backToCalendar')}</Link><div className="mb-10 mt-10"><h1 className="section-title">{t('followFavorites')}</h1><p className="mt-3 max-w-xl text-default-500">{t('exploreArtists')}</p></div></>;
}
