'use client';

import Link from 'next/link';
import { useLanguage } from './language-provider';

type PageKind = 'about' | 'contact' | 'privacy' | 'terms';
const content = {
  en: {
    about: ['About COMEBACK NOTE', 'COMEBACK NOTE is a simple English-language calendar for K-pop releases, concerts, tours, and weekly charts.', 'We organize publicly available schedule information into a clear format for international fans.'],
    contact: ['Contact', 'Found an incorrect date, missing event, or source issue? We would love to hear from you.', 'Email hello@comebacknote.com with the artist, event, and a reliable source link.'],
    privacy: ['Privacy Policy', 'COMEBACK NOTE may store preferences such as tracked artists in your browser local storage.', 'For privacy questions, contact privacy@comebacknote.com.'],
    terms: ['Terms of Use', 'COMEBACK NOTE provides schedule information for general reference. Dates and event details can change.', 'Check the linked official source before making travel or purchase decisions.'],
  },
  ko: {
    about: ['COMEBACK NOTE 소개', 'COMEBACK NOTE는 K-pop 릴리즈, 콘서트, 투어와 주간 차트를 위한 캘린더입니다.', '공개된 일정 정보를 보기 쉽게 정리해 해외 팬들이 중요한 일정을 확인할 수 있도록 돕습니다.'],
    contact: ['문의하기', '잘못된 날짜, 누락된 일정 또는 출처 문제가 있다면 알려주세요.', '아티스트, 일정 정보와 신뢰할 수 있는 출처 링크를 hello@comebacknote.com으로 보내주세요.'],
    privacy: ['개인정보 처리방침', 'COMEBACK NOTE는 팔로우한 아티스트 같은 설정을 브라우저 로컬 저장소에 보관할 수 있습니다.', '개인정보 관련 문의는 privacy@comebacknote.com으로 보내주세요.'],
    terms: ['이용약관', 'COMEBACK NOTE는 참고용 일정 정보를 제공합니다. 날짜와 상세 내용은 변경될 수 있습니다.', '여행이나 구매 전에 연결된 공식 출처를 확인하세요.'],
  },
} as const;

export function InfoPage({ kind }: { kind: PageKind }) {
  const { locale, t } = useLanguage();
  const [title, intro, detail] = content[locale][kind];
  return <main className="min-h-screen py-16"><article className="wrap max-w-3xl"><Link href="/" className="text-sm font-bold text-default-500">{t('backToCalendar')}</Link><h1 className="mt-10 text-5xl font-black tracking-tight">{title}</h1>{(kind === 'privacy' || kind === 'terms') && <p className="mt-3 text-sm text-default-500">{locale === 'ko' ? '시행일: 2026년 12월 30일' : 'Effective date: December 30, 2026'}</p>}<div className="prose mt-8 max-w-none text-default-600"><p>{intro}</p><p>{detail}</p></div></article></main>;
}
