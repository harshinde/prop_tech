import type { Metadata } from 'next';
import { getAllProjectsWithSummary, getProjectBundleBySlug } from '@/db/queries';
import { StudioClient } from '@/components/StudioClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'AI Pitch Studio & Polygon Mapper — LayoutPitch',
  description:
    'Convert sanctioned CAD layouts, static PDF brochures, and CSV inventory sheets into live interactive masterplans in minutes.',
};

export default async function StudioPage() {
  const summaries = await getAllProjectsWithSummary();
  const bundles = await Promise.all(
    summaries.map((s) => getProjectBundleBySlug(s.slug, { includeLeadsPii: false })),
  );
  const projectsBundle = bundles
    .filter((b): b is NonNullable<typeof b> => Boolean(b))
    .map((b) => ({ project: b.project, units: b.units }));

  return <StudioClient projectsBundle={projectsBundle} />;
}
