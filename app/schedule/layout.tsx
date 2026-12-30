import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'K-pop comeback schedule - COMEBACK NOTE',
  description: 'Browse K-pop comeback, album, concert, and event schedules by month, artist, genre, and agency.',
  alternates: {
    canonical: '/en/schedule',
    languages: {
      en: '/en/schedule',
      ko: '/ko/schedule',
    },
  },
};

export default function ScheduleLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
