import type { MetadataRoute } from 'next';

const artistSlugs = ['ive', 'nmixx', 'boynextdoor', 'le-sserafim', 'day6', 'txt', 'aespa', 'woodz', 'riize'];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const updated = new Date();
  return [
    { url: baseUrl, lastModified: updated, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/charts`, lastModified: updated, changeFrequency: 'weekly', priority: 0.8 },
    ...artistSlugs.map((slug) => ({ url: `${baseUrl}/artists/${slug}`, lastModified: updated, changeFrequency: 'weekly' as const, priority: 0.8 }))
  ];
}
