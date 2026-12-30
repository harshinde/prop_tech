import type { MetadataRoute } from 'next';
import { CORRIDOR_BRIEFS } from '@/lib/corridors';
import { getAllProjectsWithSummary } from '@/db/queries';

export const dynamic = 'force-dynamic';

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://layoutpitch.com').replace(/\/$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/corridors`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/pricing`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/studio`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
  ];

  const corridorRoutes: MetadataRoute.Sitemap = CORRIDOR_BRIEFS.map((corridor) => ({
    url: `${BASE_URL}/corridors/${corridor.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  let showcaseRoutes: MetadataRoute.Sitemap = [];
  try {
    const projects = await getAllProjectsWithSummary();
    showcaseRoutes = projects
      .filter((p) => p.isDemo)
      .map((project) => ({
        url: `${BASE_URL}/pitch/${project.slug}`,
        lastModified: now,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }));
  } catch {
    showcaseRoutes = [];
  }

  return [...staticRoutes, ...corridorRoutes, ...showcaseRoutes];
}
