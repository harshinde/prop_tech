import Link from 'next/link';
import {
  ArrowUpRight,
  BarChart3,
  ShieldCheck,
  Sparkles,
  MapPin,
  Layers,
  Users,
  Eye,
  Flame,
  Compass,
  FolderKanban,
} from 'lucide-react';
import { getAllProjectsWithSummary, getAllChannelPartners } from '@/db/queries';
import { ASSET_TYPE_META, LIFECYCLE_STAGE_META, formatInrCompact } from '@/lib/types';
import { CORRIDOR_BRIEFS, NATIONAL_IILB_HIGHLIGHTS } from '@/lib/corridors';
import { AuthButton } from '@/components/AuthButton';
import { LayoutPitchLogo } from '@/components/LayoutPitchLogo';
import { PlatformHeroShowcase } from '@/components/PlatformHeroShowcase';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [projects, cps] = await Promise.all([
    getAllProjectsWithSummary(),
    getAllChannelPartners(),
  ]);

  // Keep the B2B Home Page strictly curated to 3 stage-diverse reference examples
  // (Early-Stage CAD, Mid-Stage Launch, Late-Stage Ready) — dedicated client launches live in Studio.
  const stageOrder = { early_stage: 0, mid_stage: 1, late_stage: 2 } as const;
  const featuredDemos = projects
    .filter((p) => p.isDemo)
    .sort((a, b) => stageOrder[a.lifecycleStage] - stageOrder[b.lifecycleStage])
    .slice(0, 3);

  const workspaceProjects = projects.filter((p) => !p.isDemo);

  const cpForVertical: Record<string, string> = {
    plotted_estate: cps[0]?.slug || 'sharma-realty',
    commercial_sco: cps[2]?.slug || 'aravalli-commercial',
    industrial_park: cps[3]?.slug || 'deccan-industrial-ipc',
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="focus:outline-none">
            <LayoutPitchLogo subtitle="Real Estate Go-To-Market Platform" />
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/corridors"
              className="hidden items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition sm:inline-flex"
            >
              <Compass className="h-3.5 w-3.5 text-[#15803D]" />
              Corridors
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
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

      <main className="mx-auto max-w-7xl space-y-24 px-4 pt-12 sm:px-6 sm:pt-16">
        {/* Rotating 3-Persona B2B Platform Hero */}
        <PlatformHeroShowcase />

        {/* Curated 3-Stage Reference Showcase (Early / Mid / Late Stage) */}
        <section id="examples" className="scroll-mt-20 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="tp-eyebrow text-[var(--ink-muted)]">
                Interactive Reference Showcases • Illustrative Samples
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)] sm:text-4xl">
                Built for Every Stage of a Project’s Lifecycle
              </h2>
            </div>
            <p className="max-w-md text-sm text-[var(--ink-secondary)]">
              Explore how LayoutPitch adapts from an <strong>early-stage CAD layout</strong> to an{' '}
              <strong>active construction launch</strong> and a{' '}
              <strong>ready-to-occupy asset</strong>. Client launches use verified promoter photos
              and architect plans.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {featuredDemos.map((proj) => {
              const meta = ASSET_TYPE_META[proj.assetType];
              const stageMeta = LIFECYCLE_STAGE_META[proj.lifecycleStage];
              const cpSlug = cpForVertical[proj.assetType] || 'sharma-realty';
              const isEarlyCad = proj.masterplanMode === 'architectural_cad';

              return (
                <article
                  key={proj.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white shadow-xs transition hover:border-[#151412]/35"
                >
                  {/* Visual Preview — Early-Stage shows crisp Architectural CAD schematic; Mid/Late show clearly labeled illustrative visuals */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#151412]">
                    {isEarlyCad ? (
                      <div className="flex h-full w-full flex-col justify-between bg-[#FAF8F3] p-4 text-[#151412]">
                        <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden="true">
                          <rect x="6" y="6" width="388" height="208" rx="8" fill="#F2EEE4" stroke="#151412" strokeOpacity="0.18" />
                          <path d="M 16 155 L 384 155 M 200 16 L 200 204" stroke="#151412" strokeOpacity="0.1" strokeWidth="14" />
                          <rect x="24" y="24" width="70" height="52" rx="4" fill="#15803d" fillOpacity="0.22" stroke="#15803d" strokeWidth="1.5" />
                          <text x="59" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="monospace" fill="#151412">P-01</text>
                          <rect x="104" y="24" width="70" height="52" rx="4" fill="#b45309" fillOpacity="0.22" stroke="#b45309" strokeWidth="1.5" />
                          <text x="139" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="monospace" fill="#151412">P-02</text>
                          <rect x="24" y="88" width="70" height="52" rx="4" fill="#b91c1c" fillOpacity="0.16" stroke="#b91c1c" strokeWidth="1.5" />
                          <text x="59" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="monospace" fill="#151412">P-04</text>
                          <rect x="104" y="88" width="70" height="52" rx="4" fill="#15803d" fillOpacity="0.34" stroke="#151412" strokeWidth="1.8" />
                          <text x="139" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="monospace" fill="#151412">P-06</text>
                          <rect x="220" y="24" width="152" height="62" rx="6" fill="#0f6a62" fillOpacity="0.12" stroke="#0f6a62" strokeDasharray="4 3" />
                          <text x="296" y="58" textAnchor="middle" fontSize="9.5" fontWeight="600" fontFamily="monospace" fill="#0f6a62">CLUBHOUSE &amp; PARK</text>
                          <rect x="220" y="96" width="72" height="44" rx="4" fill="#15803d" fillOpacity="0.22" stroke="#15803d" strokeWidth="1.5" />
                          <text x="256" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="monospace" fill="#151412">P-11</text>
                          <rect x="300" y="96" width="72" height="44" rx="4" fill="#475569" fillOpacity="0.16" stroke="#475569" strokeWidth="1.5" />
                          <text x="336" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="monospace" fill="#151412">P-12</text>
                        </svg>
                      </div>
                    ) : (
                      <img
                        src={
                          proj.lifecycleStage === 'mid_stage'
                            ? proj.beforeImageUrl
                            : proj.afterImageUrl
                        }
                        alt={`${proj.name} — ${proj.mediaProvenance}`}
                        className="h-full w-full object-cover"
                      />
                    )}

                    <span className="absolute left-3 top-3 rounded-full bg-[#151412]/88 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                      {stageMeta.shortLabel}
                    </span>
                    <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 font-mono text-[10px] font-semibold text-[var(--ink-primary)]">
                      {meta.shortLabel}
                    </span>
                    <span className="absolute bottom-2.5 left-3 rounded-full border border-white/20 bg-[#151412]/82 px-2.5 py-0.5 font-mono text-[10px] text-[#F6F4EF] backdrop-blur-sm">
                      {isEarlyCad
                        ? 'Sample • Vector CAD Layout'
                        : 'Sample • Illustrative Visual Only'}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          {proj.microMarket}, {proj.city}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] font-semibold text-emerald-800">
                          {proj.stats.availableUnits}/{proj.stats.totalUnits} Open
                        </span>
                      </div>
                      <h3 className="mt-1 font-sans font-semibold tracking-[-0.01em] text-xl text-[var(--ink-primary)]">
                        {proj.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                        {proj.tagline}
                      </p>

                      <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3 text-xs">
                        <div>
                          <p className="text-xs font-medium text-[var(--ink-muted)]">
                            {proj.assetType === 'industrial_park' ? 'Sample Lease' : 'Sample Guide'}
                          </p>
                          <p className="mt-0.5 font-mono font-bold text-[var(--ink-primary)]">
                            {formatInrCompact(proj.stats.startingPriceInr)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[var(--ink-muted)]">
                            Sample Demand
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-2 font-mono font-semibold text-[var(--ink-primary)]">
                            <span className="inline-flex items-center gap-0.5">
                              <Eye className="h-3 w-3 text-emerald-700" /> {proj.stats.totalViews}
                            </span>
                            <span className="inline-flex items-center gap-0.5">
                              <Flame className="h-3 w-3 text-amber-600" /> {proj.stats.totalEois}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
                      <Link
                        href={`/pitch/${proj.slug}`}
                        className="flex w-full items-center justify-between rounded-xl bg-[#151412] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2c2a27] transition"
                      >
                        <span>
                          {isEarlyCad ? 'Inspect CAD Masterplan Pitch' : 'Inspect Interactive Pitch'}
                        </span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href={`/pitch/${proj.slug}/p/${cpSlug}`}
                          className="flex items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 transition"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" /> CP Link
                        </Link>
                        <Link
                          href={`/dashboard/${proj.slug}`}
                          className="flex items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
                        >
                          <BarChart3 className="h-3.5 w-3.5" /> Heatmap
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Studio Conversion Banner — Dedicated Brand Workspace */}
        <section className="rounded-3xl border border-[var(--border-hairline)] bg-[#151412] p-8 text-[#F6F4EF] sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <LayoutPitchLogo theme="dark" size="sm" />
                <span className="tp-eyebrow text-amber-300">
                  Dedicated Brand Workspace • Full Data Ownership
                </span>
              </div>
              <h2 className="font-serif text-3xl text-white sm:text-4xl">
                Bring your own CAD plans, drone photos, and inventory sheet.
              </h2>
              <p className="max-w-2xl text-sm leading-[1.7] text-[#D6D3CD]">
                Every campaign you build in LayoutPitch Studio publishes to its own dedicated live
                URL for WhatsApp, ads, and Channel Partners—keeping your brand experience and buyer
                demand intelligence 100% yours.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <Link
                href="/pricing?source=/#inquire"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#151412] hover:bg-[#EAE6DE] transition lg:w-auto"
              >
                <Sparkles className="h-4 w-4" />
                Request a Demo of Your Project
              </Link>
              <Link
                href="/studio"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition lg:w-auto"
              >
                Open Pitch Studio <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              {workspaceProjects.length > 0 && (
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-200 hover:underline"
                >
                  <FolderKanban className="h-3.5 w-3.5" />
                  {workspaceProjects.length} custom workspace{' '}
                  {workspaceProjects.length === 1 ? 'campaign' : 'campaigns'} live in Studio →
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* India Growth Corridor Intelligence Briefs (DPIIT / IILB Context -> Studio Funnel) */}
        <section className="space-y-6 border-t border-[var(--border-hairline)] pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="tp-eyebrow text-[#15803D]">
                Corridor Intelligence • {NATIONAL_IILB_HIGHLIGHTS.mappedParks} Mapped Parks •{' '}
                {NATIONAL_IILB_HIGHLIGHTS.availableHectares} Open
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)] sm:text-4xl">
                India Industrial &amp; Growth Corridor Briefs
              </h2>
            </div>
            <Link
              href="/corridors"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
            >
              Explore All Corridors <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORRIDOR_BRIEFS.map((corridor) => (
              <Link
                key={corridor.slug}
                href={`/corridors/${corridor.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-white p-6 transition hover:border-[#151412]/40"
              >
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)]">
                    <MapPin className="h-3 w-3 text-[#15803D]" />
                    {corridor.state}
                  </span>
                  <h3 className="mt-1.5 font-sans font-semibold tracking-[-0.01em] text-lg text-[var(--ink-primary)] group-hover:text-[#15803D] transition">
                    {corridor.shortName}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                    {corridor.headline}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-primary)]">
                  Open Brief &amp; Map <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Core Platform Capabilities Strip */}
        <section className="grid gap-5 border-t border-[var(--border-hairline)] pt-12 md:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
            <Compass className="h-5 w-5 text-[#9a4d1f]" />
            <h3 className="mt-3 font-sans font-semibold tracking-[-0.01em] text-xl text-[var(--ink-primary)]">
              Early CAD to Completed Visuals
            </h3>
            <p className="mt-2 text-sm leading-[1.7] text-[var(--ink-secondary)]">
              Launch day one with sanctioned vector CAD layouts, upgrade to drone progress shots
              mid-construction, and mark verified asset provenance on every view.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
            <Users className="h-5 w-5 text-[#0f6a62]" />
            <h3 className="mt-3 font-sans font-semibold tracking-[-0.01em] text-xl text-[var(--ink-primary)]">
              CP-Safe First-Touch Attribution
            </h3>
            <p className="mt-2 text-sm leading-[1.7] text-[var(--ink-secondary)]">
              Every partner gets a co-branded link displaying their agency bar, backed by a 45-day
              first-touch lead lock and scannable Site-Visit Gate Pass QR code.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
            <Layers className="h-5 w-5 text-[#1d4ed8]" />
            <h3 className="mt-3 font-sans font-semibold tracking-[-0.01em] text-xl text-[var(--ink-primary)]">
              Live Demand &amp; Pricing Signals
            </h3>
            <p className="mt-2 text-sm leading-[1.7] text-[var(--ink-secondary)]">
              Track plot and unit interest before contracts are signed—spotting peak-demand facing
              or corner inventory so you optimize PLC and release timing.
            </p>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-8 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-3">
            <LayoutPitchLogo size="sm" />
            <span>© {new Date().getFullYear()} LayoutPitch</span>
          </div>
          <nav className="flex flex-wrap items-center gap-5">
            <Link href="/corridors" className="hover:text-[var(--ink-primary)]">
              Corridors
            </Link>
            <Link href="/pricing" className="hover:text-[var(--ink-primary)]">
              Pricing
            </Link>
            <Link href="/studio" className="hover:text-[var(--ink-primary)]">
              Studio
            </Link>
            <Link href="/privacy" className="hover:text-[var(--ink-primary)]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--ink-primary)]">
              Terms of Service
            </Link>
          </nav>
        </footer>
      </main>
    </div>
  );
}
