import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowUpRight,
  Compass,
  MapPin,
  Sparkles,
  Layers,
  Building2,
  ShieldCheck,
  BarChart3,
} from 'lucide-react';
import { CORRIDOR_BRIEFS, NATIONAL_IILB_HIGHLIGHTS } from '@/lib/corridors';
import { ASSET_TYPE_META } from '@/lib/types';
import { LayoutPitchLogo } from '@/components/LayoutPitchLogo';
import { AuthButton } from '@/components/AuthButton';

export const metadata: Metadata = {
  title: 'India Industrial & Growth Corridor Briefs — LayoutPitch',
  description:
    'Data-backed spatial briefs across India’s high-velocity industrial, commercial SCO, and plotted real estate corridors—grounded in DPIIT India Industrial Land Bank (IILB) milestones and built for developers, mandate houses, and IPCs.',
  openGraph: {
    title: 'India Industrial & Growth Corridor Briefs | LayoutPitch',
    description:
      'Explore connectivity, plug-and-play utilities, and active real estate opportunities across Dholera SIR, Chakan MIDC, Devanahalli KIADB, and Dwarka Expressway NCR.',
  },
};

export default function CorridorsIndexPage() {
  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="focus:outline-none">
            <LayoutPitchLogo subtitle="Corridor Intelligence" />
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="hidden rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] sm:inline-flex"
            >
              Platform
            </Link>
            <Link
              href="/corridors"
              className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
            >
              <Compass className="h-3.5 w-3.5 text-[#15803D]" />
              Corridors
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
            >
              Pricing
            </Link>
            <AuthButton />
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2c2a27] transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Pitch Studio
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-14 px-4 pt-12 sm:px-6 sm:pt-16">
        {/* Hero: DPIIT Macro Context + Affirmative Conversion Framing */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-900">
              <MapPin className="h-3.5 w-3.5" />
              {NATIONAL_IILB_HIGHLIGHTS.asOfDate}
            </span>
            <h1 className="font-serif text-4xl leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
              India Growth Corridor Intelligence for Developers, IPCs &amp; Mandate Teams
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)]">
              Explore infrastructure benchmarks, plug-and-play utility readiness, and Google Maps
              connectivity across India’s fastest-absorbing industrial, commercial SCO, and plotted
              corridors—then turn your own corridor layout into a live interactive pitch room in
              minutes.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-5 lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              National Supply Milestone (DPIIT)
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#FAF9F6] p-3">
                <p className="font-serif text-2xl text-[var(--ink-primary)]">
                  {NATIONAL_IILB_HIGHLIGHTS.mappedParks}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">Mapped Industrial Parks</p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] p-3">
                <p className="font-serif text-2xl text-[#15803D]">
                  {NATIONAL_IILB_HIGHLIGHTS.availableHectares}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">Open Industrial Land</p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] p-3">
                <p className="font-serif text-2xl text-[var(--ink-primary)]">
                  {NATIONAL_IILB_HIGHLIGHTS.plugAndPlayParks}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">Operational Plug-and-Play</p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] p-3">
                <p className="font-serif text-2xl text-[#9a4d1f]">
                  {NATIONAL_IILB_HIGHLIGHTS.bhavyaNewParks}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  BHAVYA ({NATIONAL_IILB_HIGHLIGHTS.bhavyaOutlay})
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Corridor Cards Grid */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Interactive Micro-Market Briefs
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
                Select a Corridor to Explore Maps, Utilities &amp; Launch Playbooks
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              Open access • Grounded in public DPIIT / NICDP &amp; state authority data
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {CORRIDOR_BRIEFS.map((corridor) => (
              <article
                key={corridor.slug}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-white p-6 shadow-xs transition hover:border-[#151412]/35"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F6] border border-[var(--border-hairline)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--ink-primary)]">
                      <MapPin className="h-3 w-3 text-[#15803D]" />
                      {corridor.state} • {corridor.city}
                    </span>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                      {corridor.programTag}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl text-[var(--ink-primary)]">
                      {corridor.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {corridor.headline}
                    </p>
                  </div>

                  {/* Active Asset Verticals */}
                  <div className="flex flex-wrap gap-1.5">
                    {corridor.primaryVerticals.map((v) => (
                      <span
                        key={v}
                        className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)]"
                      >
                        {ASSET_TYPE_META[v].shortLabel}
                      </span>
                    ))}
                  </div>

                  {/* Key Metrics Preview */}
                  <div className="grid grid-cols-2 gap-2.5 border-y border-[var(--border-hairline)] py-3.5 text-xs">
                    {corridor.metrics.slice(0, 2).map((m) => (
                      <div key={m.label}>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                          {m.label}
                        </p>
                        <p className="mt-0.5 font-semibold text-[var(--ink-primary)]">{m.value}</p>
                        <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{m.subtext}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/corridors/${corridor.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27] transition"
                  >
                    Open Corridor Brief &amp; Map
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/studio?vertical=${corridor.recommendedStudioVertical}&corridor=${corridor.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline"
                  >
                    Launch a {corridor.shortName} Project →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Conversion Banner into Studio */}
        <section className="rounded-3xl border border-[var(--border-hairline)] bg-[#151412] p-8 text-[#F6F4EF] sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 lg:col-span-8">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
                Built for Every Indian Growth Corridor
              </p>
              <h2 className="font-serif text-3xl text-white sm:text-4xl">
                Turn your sanctioned site layout into a live, shareable corridor pitch room.
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#D6D3CD]">
                Upload your CAD plan or masterplan image, tag available plots or warehouse bays,
                mint lead-locked Channel Partner links, and share one high-trust URL across
                WhatsApp, IPCs, and global buyer desks.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#D6D3CD]">
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-emerald-400" /> CAD &amp; Aerial Sync
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> 45-Day CP Lead Lock
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BarChart3 className="h-3.5 w-3.5 text-emerald-400" /> Unit Demand Heatmaps
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-emerald-400" /> Isolated Brand URL
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <Link
                href="/studio"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#151412] hover:bg-[#EAE6DE] transition lg:w-auto"
              >
                <Sparkles className="h-4 w-4" />
                Open LayoutPitch Studio
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
