import type { Metadata } from 'next';
import { getCorridorBySlug } from '@/lib/corridors';
import { PricingClient, type PricingTrack } from '@/components/PricingClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Pricing & Pilot Onboarding — LayoutPitch',
  description:
    'Flexible launch pilot, mandate retainer, and enterprise onboarding models for Indian real estate developers, mandate houses, and industrial IPCs. Request a live interactive preview of your layout.',
  openGraph: {
    title: 'Pricing & Pilot Onboarding | LayoutPitch',
    description:
      'Request a tailored interactive masterplan preview and pilot scope for your plotted estate, commercial SCO, or Grade-A industrial park.',
  },
};

const VALID_TRACKS: PricingTrack[] = [
  'launch_pilot',
  'mandate_retainer',
  'enterprise_ipc',
  'cp_network',
];

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; corridor?: string; source?: string }>;
}) {
  const { track, corridor, source } = await searchParams;
  const initialTrack =
    track && VALID_TRACKS.includes(track as PricingTrack)
      ? (track as PricingTrack)
      : 'launch_pilot';

  const matchedCorridor = corridor ? getCorridorBySlug(corridor) : undefined;

  return (
    <PricingClient
      initialTrack={initialTrack}
      initialCorridorName={matchedCorridor ? `${matchedCorridor.shortName}, ${matchedCorridor.state}` : null}
      initialCorridorSlug={matchedCorridor?.slug ?? null}
      initialSourcePath={source || '/pricing'}
    />
  );
}
