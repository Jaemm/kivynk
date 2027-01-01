import type { MetadataRoute } from 'next';
import { db } from './lib/db';

const artistSlugs = ['ive', 'nmixx', 'boynextdoor', 'le-sserafim', 'day6', 'txt', 'aespa', 'woodz', 'riize'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const updated = new Date();
  const localized = (path: string, changeFrequency: 'daily' | 'weekly' | 'monthly', priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${baseUrl}/en${path}`,
    lastModified: updated,
    changeFrequency,
    priority,
    alternates: { languages: { en: `${baseUrl}/en${path}`, ko: `${baseUrl}/ko${path}` } },
  });
  const staticUrls: MetadataRoute.Sitemap = [
    localized('', 'daily', 1),
    localized('/charts', 'weekly', 0.8),
    localized('/schedule', 'daily', 0.9),
    ...['about', 'privacy', 'terms', 'contact'].map((path) => localized(`/${path}`, 'monthly', 0.4)),
    ...artistSlugs.map((slug) => localized(`/artists/${slug}`, 'weekly', 0.8)),
  ];
  try {
    const result = await db.query<{ kopis_id: string; start_date: string }>({
      text: 'SELECT kopis_id, start_date::text FROM kopis_events WHERE COALESCE(end_date, start_date) >= CURRENT_DATE ORDER BY start_date ASC LIMIT 500',
    });
    return [...staticUrls, localized('/concerts', 'daily', 0.8), ...result.rows.map((event) => ({
      url: `${baseUrl}/en/concerts/${event.kopis_id}`,
      lastModified: new Date(`${event.start_date}T00:00:00Z`),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
      alternates: {
        languages: {
          en: `${baseUrl}/en/concerts/${event.kopis_id}`,
          ko: `${baseUrl}/ko/concerts/${event.kopis_id}`,
        },
      },
    }))];
  } catch {
    return [...staticUrls, localized('/concerts', 'daily', 0.8)];
  }
}
