import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Compass,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CORRIDOR_BRIEFS, getCorridorBySlug } from '@/lib/corridors';
import { ASSET_TYPE_META } from '@/lib/types';
import { LayoutPitchLogo } from '@/components/LayoutPitchLogo';
import { AuthButton } from '@/components/AuthButton';
import { GoogleMapsCorridor } from '@/components/GoogleMapsCorridor';

export function generateStaticParams() {
  return CORRIDOR_BRIEFS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const corridor = getCorridorBySlug(slug);
  if (!corridor) return { title: 'Corridor Not Found — LayoutPitch' };

  return {
    title: `${corridor.name} (${corridor.state}) — Corridor Intelligence Brief | LayoutPitch`,
    description: corridor.seoDescription,
    openGraph: {
      title: `${corridor.name} — Industrial & Real Estate Corridor Brief`,
      description: corridor.seoDescription,
      type: 'article',
    },
  };
}

export default async function CorridorBriefPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const corridor = getCorridorBySlug(slug);
  if (!corridor) notFound();

  const otherCorridors = CORRIDOR_BRIEFS.filter((c) => c.slug !== corridor.slug);
  const studioHref = `/studio?vertical=${corridor.recommendedStudioVertical}&corridor=${corridor.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'LayoutPitch', item: 'https://layoutpitch.com' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Corridors',
        item: 'https://layoutpitch.com/corridors',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: corridor.name,
        item: `https://layoutpitch.com/corridors/${corridor.slug}`,
      },
    ],
  };

  return (
    <div className="min-h-screen pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="focus:outline-none shrink-0">
              <LayoutPitchLogo size="sm" />
            </Link>
            <span className="hidden text-[var(--border-hairline)] sm:inline">/</span>
            <Link
              href="/corridors"
              className="hidden items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] sm:inline-flex"
            >
              Corridors
            </Link>
          </div>

          <nav className="flex items-center gap-2">
            <Link
              href="/corridors"
              className="hidden items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Corridors
            </Link>
            <Link
              href={`/pricing?corridor=${corridor.slug}&source=/corridors/${corridor.slug}#inquire`}
              className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Pricing
            </Link>
            <AuthButton />
            <Link
              href={studioHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2c2a27] transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Launch Pitch</span>
              <span className="sm:hidden">Studio</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-14 px-4 pt-10 sm:px-6 sm:pt-14">
        {/* SECTION 1: Above-the-Fold Split Hero + Direct Conversion Card */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-8">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
              <Link href="/" className="hover:text-[var(--ink-primary)]">
                LayoutPitch
              </Link>
              <span>/</span>
              <Link href="/corridors" className="hover:text-[var(--ink-primary)]">
                Corridors
              </Link>
              <span>/</span>
              <span className="font-medium text-[var(--ink-primary)]">{corridor.shortName}</span>
            </nav>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-900">
                  <MapPin className="h-3.5 w-3.5" />
                  {corridor.programTag}
                </span>
                <span className="rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1 font-mono text-[11px] text-[var(--ink-secondary)]">
                  {corridor.state} • {corridor.city}
                </span>
              </div>

              <h1 className="font-serif text-4xl leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
                {corridor.name}
              </h1>

              <p className="text-lg font-medium text-[var(--ink-primary)]">{corridor.headline}</p>

              <p className="max-w-3xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                {corridor.executiveSummary}
              </p>
            </div>

            {/* Anchor Sectors */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Anchor Demand:
              </span>
              {corridor.anchorSectors.map((sector) => (
                <span
                  key={sector}
                  className="rounded-full bg-white border border-[var(--border-hairline)] px-3 py-1 text-xs font-medium text-[var(--ink-primary)]"
                >
                  {sector}
                </span>
              ))}
            </div>

            {/* 4 Corridor KPI Tiles */}
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {corridor.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {metric.label}
                  </p>
                  <p className="mt-1.5 font-serif text-xl font-medium text-[var(--ink-primary)]">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[var(--ink-secondary)]">
                    {metric.subtext}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* High-Conversion Corridor Action Card */}
          <aside className="rounded-3xl border border-[#151412]/15 bg-[#151412] p-6 text-[#F6F4EF] shadow-sm lg:sticky lg:top-24 lg:col-span-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
              <Sparkles className="h-3 w-3" /> For Corridor Developers &amp; IPCs
            </span>

            <h2 className="mt-4 font-serif text-2xl leading-snug text-white">
              {corridor.conversionCtaTitle}
            </h2>

            <p className="mt-2.5 text-xs leading-relaxed text-[#D6D3CD]">
              {corridor.conversionCtaBody}
            </p>

            <ul className="mt-5 space-y-2.5 text-xs text-[#F6F4EF]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Interactive CAD &amp; aerial masterplan with live unit availability</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Co-branded IPC &amp; broker links backed by 45-day lead locking</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Real-time demand heatmaps showing which plots or bays attract peak EOIs</span>
              </li>
            </ul>

            <div className="mt-6 space-y-2.5">
              <Link
                href={`/pricing?track=launch_pilot&corridor=${corridor.slug}&source=/corridors/${corridor.slug}#inquire`}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#151412] hover:bg-[#EAE6DE] transition"
              >
                <Sparkles className="h-4 w-4" />
                Request a {corridor.shortName} Pilot Demo
              </Link>
              <Link
                href={studioHref}
                className="flex w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition"
              >
                {corridor.conversionCtaButton}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/pitch/${corridor.sampleShowcaseSlug}`}
                className="flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-transparent px-4 py-2 text-[11px] font-medium text-[#D6D3CD] hover:bg-white/5 transition"
              >
                Preview {corridor.sampleShowcaseLabel.split(' (')[0]} Sample
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <p className="mt-3 text-center font-mono text-[10px] text-[#A8A29E]">
              Dedicated project URL • Ready in minutes
            </p>
          </aside>
        </section>

        {/* SECTION 2: Interactive Google Maps Corridor Explorer */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Spatial Connectivity Map
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
                {corridor.shortName} Infrastructure &amp; Drive-Time Corridor
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1 text-xs font-medium text-[var(--ink-secondary)]">
              <Compass className="h-3.5 w-3.5 text-[#15803D]" />
              {corridor.plugAndPlayStatus}
            </span>
          </div>

          <GoogleMapsCorridor
            project={{
              name: corridor.name,
              lat: corridor.lat,
              lng: corridor.lng,
              microMarket: corridor.microMarket,
              city: corridor.city,
              landmarks: corridor.landmarks,
            }}
          />
        </section>

        {/* SECTION 3: Utility & Infrastructure Scorecard + 3-Vertical Halo Opportunities */}
        <section className="grid gap-8 lg:grid-cols-12">
          {/* Utilities & Readiness */}
          <div className="space-y-4 lg:col-span-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Infrastructure &amp; Utility Readiness
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
                Key Site Benchmarks
              </h2>
            </div>

            <div className="space-y-3">
              {corridor.utilities.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {spec.label}
                    </span>
                    <Zap className="h-3.5 w-3.5 text-[#15803D]" />
                  </div>
                  <p className="mt-1 font-serif text-xl text-[var(--ink-primary)]">{spec.value}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {spec.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Vertical Real Estate Opportunities in This Corridor */}
          <div className="space-y-4 lg:col-span-7">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Active Private Development Formats
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
                How Real Estate Launches Scale Around {corridor.shortName}
              </h2>
            </div>

            <div className="space-y-4">
              {corridor.opportunities.map((opp) => {
                const meta = ASSET_TYPE_META[opp.assetType];
                return (
                  <div
                    key={opp.title}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#FAF9F6] border border-[var(--border-hairline)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--ink-primary)]">
                        {meta.label}
                      </span>
                      <Link
                        href={`/studio?vertical=${opp.assetType}&corridor=${corridor.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline"
                      >
                        Use {meta.shortLabel} Template →
                      </Link>
                    </div>
                    <h3 className="mt-3 font-serif text-2xl text-[var(--ink-primary)]">
                      {opp.title}
                    </h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
                      <div className="rounded-xl bg-[#FAF9F6] p-3">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                          Typical Inventory Format
                        </p>
                        <p className="mt-1 font-medium text-[var(--ink-primary)]">
                          {opp.typicalFormat}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FAF9F6] p-3">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                          Primary Buyer &amp; Occupier Base
                        </p>
                        <p className="mt-1 font-medium text-[var(--ink-primary)]">
                          {opp.buyerProfile}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      <strong className="text-[var(--ink-primary)]">Pitch Edge:</strong>{' '}
                      {opp.pitchHighlight}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: 3-Step Launch Workflow */}
        <section className="rounded-3xl border border-[var(--border-hairline)] bg-white p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                From Layout Plan to Closed Deals
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
                Launch Your {corridor.shortName} Campaign in Three Steps
              </h2>
            </div>
            <Link
              href={studioHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#151412] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2c2a27] transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {corridor.conversionCtaButton}
            </Link>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D]">
                <Layers className="h-4 w-4" /> Step 01 • Upload &amp; Tag
              </div>
              <h3 className="mt-2 font-serif text-xl text-[var(--ink-primary)]">
                Digitize Your Sanctioned Layout
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                Upload your CAD layout, masterplan sheet, and CSV unit inventory into LayoutPitch
                Studio to map interactive clickable plots, SCO blocks, or warehouse bays.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D]">
                <ShieldCheck className="h-4 w-4" /> Step 02 • Equip Partners
              </div>
              <h3 className="mt-2 font-serif text-xl text-[var(--ink-primary)]">
                Mint Co-Branded CP &amp; IPC Links
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                Issue verified partner links displaying each broker’s contact bar alongside a 45-day
                first-touch lead lock and scannable Site-Visit Gate Pass QR code.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D]">
                <BarChart3 className="h-4 w-4" /> Step 03 • Price From Demand
              </div>
              <h3 className="mt-2 font-serif text-xl text-[var(--ink-primary)]">
                Act on Live Unit Demand Heatmaps
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                Track unit views, cost-sheet unlocks, and EOI velocity in real time to optimize PLC
                pricing, stage releases, and broker incentives.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 5: Explore Other Indian Growth Corridors */}
        <section className="space-y-5 border-t border-[var(--border-hairline)] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Continue Exploring
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[var(--ink-primary)]">
                Other Indian Industrial &amp; Growth Corridors
              </h2>
            </div>
            <Link
              href="/corridors"
              className="text-xs font-semibold text-[var(--ink-primary)] underline underline-offset-4"
            >
              View All Corridors →
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {otherCorridors.map((other) => (
              <Link
                key={other.slug}
                href={`/corridors/${other.slug}`}
                className="group rounded-2xl border border-[var(--border-hairline)] bg-white p-5 transition hover:border-[#151412]/40"
              >
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  {other.state} • {other.city}
                </p>
                <h3 className="mt-1.5 font-serif text-xl text-[var(--ink-primary)] group-hover:text-[#15803D] transition">
                  {other.shortName}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {other.headline}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-primary)]">
                  Read Brief <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>

          {/* Transparent Data Attribution */}
          <footer className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] px-5 py-4 text-xs text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]" />
              {corridor.sourceNote}
            </span>
            <Link href="/studio" className="font-semibold text-[var(--ink-primary)] hover:underline">
              LayoutPitch Studio →
            </Link>
          </footer>
        </section>
      </main>
    </div>
  );
}
