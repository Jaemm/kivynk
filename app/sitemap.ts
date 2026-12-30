import type { MetadataRoute } from 'next';

const artistSlugs = ['ive', 'nmixx', 'boynextdoor', 'le-sserafim', 'day6', 'txt', 'aespa', 'woodz', 'riize'];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const updated = new Date();
  const localized = (path: string, changeFrequency: 'daily' | 'weekly' | 'monthly', priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${baseUrl}/en${path}`,
    lastModified: updated,
    changeFrequency,
    priority,
    alternates: { languages: { en: `${baseUrl}/en${path}`, ko: `${baseUrl}/ko${path}` } },
  });
  return [
    localized('', 'daily', 1),
    localized('/charts', 'weekly', 0.8),
    localized('/schedule', 'daily', 0.9),
    ...['about', 'privacy', 'terms', 'contact'].map((path) => localized(`/${path}`, 'monthly', 0.4)),
    ...artistSlugs.map((slug) => localized(`/artists/${slug}`, 'weekly', 0.8)),
  ];
}
