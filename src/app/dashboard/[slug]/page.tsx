import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProjectBundleBySlug } from '@/db/queries';
import { DashboardClient } from '@/components/DashboardClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await getProjectBundleBySlug(slug);
  if (!bundle) return { title: 'Dashboard Not Found — LayoutPitch' };
  return {
    title: `${bundle.project.name} — Demand Heatmap & Lead-Lock Dashboard | LayoutPitch`,
  };
}

export default async function ProjectDashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // Never pass private leadLocks PII into unauthenticated SSR HTML; client fetches with verified Bearer token
  const bundle = await getProjectBundleBySlug(slug, { includeLeadsPii: false });
  if (!bundle) notFound();

  return (
    <DashboardClient
      initialProject={bundle.project}
      initialUnits={bundle.units}
      initialLeadCount={bundle.leadCount}
      channelPartners={bundle.channelPartners}
      channelBreakdown={bundle.channelBreakdown}
    />
  );
}
