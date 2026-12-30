import type { Metadata } from 'next';
import {
  getAllChannelPartners,
  getAllProjectsWithSummary,
  getProjectBundleBySlug,
} from '@/db/queries';
import { getCorridorBySlug } from '@/lib/corridors';
import type { AssetType } from '@/lib/types';
import { StudioClient } from '@/components/StudioClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Pitch Studio & Masterplan Mapper — LayoutPitch',
  description:
    'Convert sanctioned CAD layouts, static PDF brochures, and CSV inventory sheets into live interactive masterplans in minutes.',
};

const VALID_VERTICALS: AssetType[] = ['plotted_estate', 'commercial_sco', 'industrial_park'];

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ vertical?: string; corridor?: string; pickRole?: string }>;
}) {
  const [{ vertical, corridor, pickRole }, summaries, channelPartners] = await Promise.all([
    searchParams,
    getAllProjectsWithSummary(),
    getAllChannelPartners(),
  ]);

  const initialVertical =
    vertical && VALID_VERTICALS.includes(vertical as AssetType)
      ? (vertical as AssetType)
      : undefined;
  const matchedCorridor = corridor ? getCorridorBySlug(corridor) : undefined;
  const corridorContext = matchedCorridor
    ? {
        slug: matchedCorridor.slug,
        name: matchedCorridor.name,
        shortName: matchedCorridor.shortName,
        state: matchedCorridor.state,
        city: matchedCorridor.city,
      }
    : null;

  const bundles = await Promise.all(
    summaries.map((s) => getProjectBundleBySlug(s.slug, { includeLeadsPii: false })),
  );
  const projectsBundle = bundles
    .filter((b): b is NonNullable<typeof b> => Boolean(b))
    .map((b) => ({ project: b.project, units: b.units, ownerId: b.ownerId }));

  return (
    <StudioClient
      projectsBundle={projectsBundle}
      channelPartners={channelPartners}
      initialVertical={initialVertical}
      corridorContext={corridorContext}
      initialPickRole={pickRole === '1'}
    />
  );
}
