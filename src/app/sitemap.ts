import type { MetadataRoute } from 'next';
import { CORRIDOR_BRIEFS } from '@/lib/corridors';

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://layoutpitch.com').replace(/\/$/, '');

const PUBLIC_SHOWCASE_SLUGS = ['solara-grove', 'apex-84', 'vayu-logistics'] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-30T00:00:00.000Z');

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/corridors`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/pricing`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/studio`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
  ];

  const corridorRoutes: MetadataRoute.Sitemap = CORRIDOR_BRIEFS.map((corridor) => ({
    url: `${BASE_URL}/corridors/${corridor.slug}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const showcaseRoutes: MetadataRoute.Sitemap = PUBLIC_SHOWCASE_SLUGS.map((slug) => ({
    url: `${BASE_URL}/pitch/${slug}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...corridorRoutes, ...showcaseRoutes];
}
