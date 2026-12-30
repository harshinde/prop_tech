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

  const cpAgency = cp ? cp.agencyName : 'Verified Partner';
  const cpSubtitle = cp
    ? `Curated by ${cp.name} (RERA Verified: ${cp.reraAgentId}) • Live interactive masterplan, unit availability & instant cost sheets in ${bundle.project.microMarket}, ${bundle.project.city}.`
    : `${bundle.project.tagline} Live interactive availability & verified RERA disclosures.`;

  return {
    title: `${bundle.project.name} — Presented by ${cpAgency}`,
    description: cpSubtitle,
    openGraph: {
      siteName: cpAgency,
      title: `${bundle.project.name} — Presented by ${cpAgency}`,
      description: cpSubtitle,
      images: [bundle.project.afterImageUrl],
      type: 'website',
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
