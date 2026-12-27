import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProjectBundleBySlug } from '@/db/queries';
import { PitchPlayerClient } from '@/components/PitchPlayerClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await getProjectBundleBySlug(slug);
  if (!bundle) return { title: 'Project Not Found — LayoutPitch' };

  return {
    title: `${bundle.project.name} — Interactive Masterplan | LayoutPitch`,
    description: `${bundle.project.tagline} RERA: ${bundle.project.reraNumber}`,
    openGraph: {
      title: `${bundle.project.name} — Live Interactive Masterplan`,
      description: bundle.project.tagline,
      images: [bundle.project.afterImageUrl],
    },
  };
}

export default async function ProjectPitchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getProjectBundleBySlug(slug);
  if (!bundle) notFound();

  return (
    <PitchPlayerClient
      initialProject={bundle.project}
      initialUnits={bundle.units}
      channelPartners={bundle.channelPartners}
      activeCp={null}
    />
  );
}
