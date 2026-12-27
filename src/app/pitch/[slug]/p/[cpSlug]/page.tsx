import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getChannelPartnerBySlug, getProjectBundleBySlug } from '@/db/queries';
import { PitchPlayerClient } from '@/components/PitchPlayerClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; cpSlug: string }>;
}): Promise<Metadata> {
  const { slug, cpSlug } = await params;
  const [bundle, cp] = await Promise.all([
    getProjectBundleBySlug(slug),
    getChannelPartnerBySlug(cpSlug),
  ]);
  if (!bundle) return { title: 'Project Not Found — LayoutPitch' };

  return {
    title: `${bundle.project.name} — Presented by ${cp ? cp.agencyName : 'Verified Partner'} | LayoutPitch`,
    description: `${bundle.project.tagline} Live interactive availability & verified RERA disclosures.`,
    openGraph: {
      title: `${bundle.project.name} | ${cp ? cp.agencyName : bundle.project.developerName}`,
      description: bundle.project.tagline,
      images: [bundle.project.afterImageUrl],
    },
  };
}

export default async function CoBrandedPitchPage({
  params,
}: {
  params: Promise<{ slug: string; cpSlug: string }>;
}) {
  const { slug, cpSlug } = await params;
  const [bundle, activeCp] = await Promise.all([
    getProjectBundleBySlug(slug),
    getChannelPartnerBySlug(cpSlug),
  ]);
  if (!bundle || !activeCp) notFound();

  return (
    <PitchPlayerClient
      initialProject={bundle.project}
      initialUnits={bundle.units}
      channelPartners={bundle.channelPartners}
      activeCp={activeCp}
    />
  );
}
