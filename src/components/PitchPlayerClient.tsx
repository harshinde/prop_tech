'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  Share2,
  BarChart3,
  MessageCircle,
  Copy,
  Check,
  Sparkles,
  CheckCircle2,
  Clock3,
  Calendar,
  X,
  UserPlus,
} from 'lucide-react';
import {
  ASSET_TYPE_META,
  type ChannelPartnerDTO,
  type ProjectDTO,
  type UnitDTO,
} from '@/lib/types';
import { VisionRevealSlider } from './VisionRevealSlider';
import { InteractiveMasterplan } from './InteractiveMasterplan';
import { GoogleMapsCorridor } from './GoogleMapsCorridor';
import { IndustrialUtilitySpecLayer } from './IndustrialUtilitySpecLayer';
import { UnitDetailDialog } from './UnitDetailDialog';
import { AuthButton } from './AuthButton';
import { useAuth } from './AuthProvider';
import { Breadcrumbs } from './Breadcrumbs';
import { captureEvent } from '@/lib/analytics';

interface PitchPlayerClientProps {
  initialProject: ProjectDTO;
  initialUnits: UnitDTO[];
  channelPartners: ChannelPartnerDTO[];
  activeCp: ChannelPartnerDTO | null;
}

export function PitchPlayerClient({
  initialProject,
  initialUnits,
  channelPartners,
  activeCp,
}: PitchPlayerClientProps) {
  const { ensureAuthHeaders } = useAuth();
  const [project] = useState(initialProject);
  const [units, setUnits] = useState(initialUnits);
  const [cps, setCps] = useState(channelPartners);
  const [selectedUnit, setSelectedUnit] = useState<UnitDTO | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // CP Co-Brand Link Modal (<dialog closedby="any">)
  const cpModalRef = useRef<HTMLDialogElement>(null);
  const cpModalTitleId = useId();
  const [newCpName, setNewCpName] = useState('');
  const [newCpAgency, setNewCpAgency] = useState('');
  const [newCpRera, setNewCpRera] = useState('');
  const [newCpPhone, setNewCpPhone] = useState('');
  const [creatingCp, setCreatingCp] = useState(false);
  const [cpFormError, setCpFormError] = useState<string | null>(null);

  const meta = ASSET_TYPE_META[project.assetType];

  const trackEvent = useCallback(
    (eventType: string, unitId?: string) => {
      captureEvent(eventType, {
        project_slug: project.slug,
        asset_type: project.assetType,
        is_demo: project.isDemo,
        cp_slug: activeCp?.slug ?? null,
        unit_id: unitId ?? null,
      });
      fetch('/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          unitId: unitId ?? null,
          cpSlug: activeCp?.slug ?? null,
          eventType,
        }),
      }).catch(() => {});
    },
    [project.id, project.slug, project.assetType, project.isDemo, activeCp?.slug],
  );

  useEffect(() => {
    trackEvent('pitch_open');
  }, [trackEvent]);

  // Safari fallback for CP share dialog
  useEffect(() => {
    const dialog = cpModalRef.current;
    if (!dialog) return;
    const handleBackdrop = (event: MouseEvent) => {
      if ('closedBy' in HTMLDialogElement.prototype) return;
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', handleBackdrop);
    return () => dialog.removeEventListener('click', handleBackdrop);
  }, []);

  const handleSelectUnit = (unit: UnitDTO) => {
    setSelectedUnit(unit);
    trackEvent('unit_click', unit.id);
    setUnits((prev) =>
      prev.map((u) =>
        u.id === unit.id
          ? { ...u, viewsCount: u.viewsCount + 1, demandScore: u.demandScore + 1 }
          : u,
      ),
    );
  };

  const refreshProjectUnits = async () => {
    try {
      const res = await fetch(`/api/projects/${project.slug}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.units) setUnits(data.units);
    } catch {}
  };

  const getShareUrl = (cpSlug?: string) => {
    if (typeof window === 'undefined') return '';
    const base = window.location.origin;
    return cpSlug
      ? `${base}/pitch/${project.slug}/p/${cpSlug}`
      : `${base}/pitch/${project.slug}`;
  };

  const copyLink = async (key: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      trackEvent('whatsapp_share');
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {}
  };

  const openWhatsAppShare = (cp?: ChannelPartnerDTO | null) => {
    const url = getShareUrl(cp?.slug);
    const text = `Explore ${project.name} (${project.microMarket}, ${project.city}) — Live Interactive Masterplan, Availability & RERA Docs: ${url}`;
    trackEvent('whatsapp_share');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleRegisterCp = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCp(true);
    setCpFormError(null);
    try {
      const authHeaders = await ensureAuthHeaders();
      if (!authHeaders) {
        setCpFormError('Please sign in with Google to mint a verified Channel Partner link.');
        return;
      }
      const res = await fetch('/api/channel-partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          name: newCpName,
          agencyName: newCpAgency,
          reraAgentId: newCpRera,
          phone: newCpPhone,
          city: project.city,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setCps((prev) => [data.channelPartner, ...prev]);
        setNewCpName('');
        setNewCpAgency('');
        setNewCpRera('');
        setNewCpPhone('');
      } else {
        const errData = await res.json().catch(() => ({}));
        setCpFormError(errData.error || 'Could not mint partner link.');
      }
    } finally {
      setCreatingCp(false);
    }
  };

  const availableUnits = units.filter((u) => u.status === 'available').length;
  const reraQrUrl = `/api/qr?data=${encodeURIComponent(
    `${project.reraPortalUrl}?rera=${project.reraNumber}`,
  )}`;

  const cpInitials = activeCp
    ? activeCp.agencyName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('')
    : '';
  const cpFirstName = activeCp ? activeCp.name.split(/\s+/)[0] : '';
  const cpDirectWhatsAppHref = activeCp
    ? `https://wa.me/${activeCp.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
        `Hi ${cpFirstName}, I'm viewing ${project.name} (${project.microMarket}, ${project.city}) on your interactive pitch link and would like to discuss available units.`,
      )}`
    : '';

  return (
    <div className="min-h-screen pb-28">
      {/* Sticky Architectural Top Navigation — Closed Co-Branded Header on /p/[cpSlug] */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {activeCp ? (
            <>
              {/* Balanced Project × Agency Lockup (zero platform/SaaS chrome) */}
              <div className="flex items-center gap-3 min-w-0">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#151412] font-mono text-xs font-bold tracking-wider text-white"
                >
                  {cpInitials}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="truncate font-sans text-base font-semibold tracking-[-0.01em] text-[var(--ink-primary)] sm:text-lg">
                      {project.name}
                    </span>
                    <span className="text-xs font-medium text-[var(--ink-muted)]">×</span>
                    <span className="truncate text-xs font-semibold text-[#15803D] sm:text-sm">
                      {activeCp.agencyName}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[var(--ink-muted)]">
                    Presented by {activeCp.name} • RERA Verified Advisor
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openWhatsAppShare(activeCp)}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share Pitch
                </button>
                <a
                  href={cpDirectWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp {cpFirstName}</span>
                </a>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2.5 min-w-0">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Hub
                </Link>
                <Link
                  href="/studio"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
                >
                  Studio
                </Link>
                <div className="min-w-0 pl-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-sans font-semibold tracking-[-0.01em] text-lg text-[var(--ink-primary)]">
                      {project.name}
                    </span>
                    <span className="hidden sm:inline-block rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                      {meta.shortLabel}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[var(--ink-muted)]">
                    {project.developerName} • {project.microMarket}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <AuthButton />
                <button
                  type="button"
                  onClick={() => cpModalRef.current?.showModal()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">CP Co-Brand Link</span>
                </button>

                <button
                  type="button"
                  onClick={() => openWhatsAppShare(null)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#15803d] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#166534] transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Share on WhatsApp</span>
                </button>

                <Link
                  href={`/dashboard/${project.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2c2a27] transition"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Demand Dashboard</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Demo Showcase Transparency Bar — doubles as Co-Branded Preview Exit Bar on demo CP links */}
      {project.isDemo && (
        <div className="border-b border-amber-200 bg-amber-50/90">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-amber-950 sm:px-6">
            <span>
              {activeCp ? (
                <>
                  <strong>Co-Branded Buyer Preview:</strong> What a buyer sees when{' '}
                  <strong>{activeCp.name}</strong> ({activeCp.agencyName}) shares this link.
                </>
              ) : (
                <>
                  <strong>Sample Showcase ({project.lifecycleStage.replace('_', ' ')}):</strong>{' '}
                  Renderings and sample RERA details are for illustrative purposes only.
                </>
              )}
            </span>
            {activeCp ? (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-100 transition"
                >
                  ← Back to Studio
                </Link>
                <Link
                  href="/studio?pickRole=1"
                  className="inline-flex items-center rounded-full border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-100 transition"
                >
                  Switch Role
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center rounded-full bg-amber-950 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-900 transition"
                >
                  Home
                </Link>
              </div>
            ) : (
              <Link
                href="/studio"
                className="shrink-0 font-semibold text-amber-950 underline underline-offset-4"
              >
                Upload Your Real Project →
              </Link>
            )}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl space-y-24 px-4 pt-8 sm:px-6 sm:pt-12">
        {/* SECTION 1: Editorial Hero + Vision Reveal */}
        <section className="space-y-8">
          {!activeCp && (
            <Breadcrumbs
              items={[
                { label: 'Home', href: '/' },
                {
                  label: project.isDemo ? 'Showcases' : 'Studio',
                  href: project.isDemo ? '/#examples' : '/studio',
                },
                { label: project.name },
              ]}
            />
          )}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 xl:col-span-8">
              <p className="tp-eyebrow text-[var(--ink-muted)]">
                {meta.label} • {project.city}, {project.state}
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-[1.12] tracking-tight text-[var(--ink-primary)] sm:text-6xl">
                {project.name}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
                {project.tagline}
              </p>
            </div>

            <div className="space-y-3 lg:col-span-5 xl:col-span-4">
              {/* Above-the-Fold Co-Branded Advisor Presentation Card (on /p/[cpSlug]) */}
              {activeCp && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-900 font-mono text-sm font-bold text-white">
                        {cpInitials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-emerald-800">
                          Presented Exclusively By
                        </p>
                        <p className="truncate font-sans text-base font-semibold text-[var(--ink-primary)]">
                          {activeCp.agencyName}
                        </p>
                        <p className="truncate text-xs text-[var(--ink-secondary)]">
                          {activeCp.name} • Direct Advisory Desk
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-900">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                      RERA {activeCp.reraAgentId}
                    </span>
                    <a
                      href={cpDirectWhatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#15803d] underline underline-offset-4 hover:text-[#166534]"
                    >
                      Message {cpFirstName} →
                    </a>
                  </div>
                </div>
              )}

              {/* Live Inventory Sync Card */}
              <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--ink-muted)]">
                    Live Inventory Sync
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    {availableUnits} of {units.length} Available
                  </span>
                </div>
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  {project.totalAreaLabel}
                </p>
                <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2 text-xs text-[var(--ink-secondary)]">
                  <span>Possession: {project.possessionTimeline}</span>
                  <a href="#masterplan" className="font-semibold text-[#151412] underline underline-offset-4">
                    Explore {meta.unitPlural} ↓
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Swipeable Vision Reveal */}
          <VisionRevealSlider
            beforeUrl={project.beforeImageUrl}
            afterUrl={project.afterImageUrl}
            projectName={project.name}
            beforeLabel={
              project.lifecycleStage === 'early_stage'
                ? 'Raw Land Survey (Illustrative)'
                : project.lifecycleStage === 'mid_stage'
                  ? 'Active Groundwork Site (Illustrative)'
                  : 'Pre-Construction Site (Illustrative)'
            }
            afterLabel={
              project.lifecycleStage === 'late_stage'
                ? 'Completed Facility Vision (Illustrative)'
                : 'Completed Concept Vision (Illustrative)'
            }
            isDemo={project.isDemo}
            provenanceLabel={project.mediaProvenance}
            onInteract={() => trackEvent('vision_reveal_drag')}
          />

          {/* Executive Key Highlights Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {project.highlights.map((hl) => (
              <div
                key={hl.label}
                className="rounded-xl border border-[var(--border-hairline)] bg-white p-4"
              >
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  {hl.label}
                </p>
                <p className="mt-1 text-base font-semibold text-[var(--ink-primary)]">{hl.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: Interactive Live Masterplan */}
        <section id="masterplan" className="scroll-mt-20 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="tp-eyebrow text-[var(--ink-muted)]">
                01 • Live Interactive Masterplan
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)] sm:text-4xl">
                Select any {meta.unitNoun.toLowerCase()} for live specs &amp; cost sheet
              </h2>
            </div>
            <p className="max-w-md text-sm text-[var(--ink-secondary)]">
              Visibility mode:{' '}
              <strong className="text-[var(--ink-primary)]">
                {project.visibilityMode === 'full_transparent'
                  ? 'Full Live Pricing & Status'
                  : project.visibilityMode === 'status_gated_pricing'
                    ? 'Live Status • Cost Sheet Gated'
                    : 'Curated Phase Release'}
              </strong>
            </p>
          </div>

          <InteractiveMasterplan
            project={project}
            units={units}
            mode="buyer"
            selectedUnitId={selectedUnit?.id ?? null}
            onSelectUnit={handleSelectUnit}
          />
        </section>

        {/* SECTION 3: Google Maps Platform Location & Infrastructure Corridor */}
        <section id="location" className="scroll-mt-20 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="tp-eyebrow text-[var(--ink-muted)]">
                02 • Location Intelligence &amp; Connectivity
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)] sm:text-4xl">
                {project.microMarket}, {project.city}
              </h2>
            </div>
            {project.corridorSlug && (
              <Link
                href={`/corridors/${project.corridorSlug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
              >
                Explore Macro Corridor Brief →
              </Link>
            )}
          </div>

          <GoogleMapsCorridor
            project={project}
            onLandmarkClick={() => trackEvent('map_landmark_click')}
          />
        </section>

        {/* SECTION 3B (Industrial Parks): Plug-and-Play Industrial Corridor & Utility Spec Layer */}
        {project.industrialSpecs && (
          <IndustrialUtilitySpecLayer
            project={project}
            specs={project.industrialSpecs}
            units={units}
            onSelectUnit={handleSelectUnit}
          />
        )}

        {/* SECTION 4: Construction Progress Timeline & Overview */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 lg:col-span-5">
            <p className="tp-eyebrow text-[var(--ink-muted)]">
              {project.industrialSpecs ? '04' : '03'} • Asset Narrative
            </p>
            <h2 className="mt-1.5 font-serif text-3xl text-[var(--ink-primary)]">
              Why {project.name}
            </h2>
            <p className="mt-3 text-sm leading-[1.7] text-[var(--ink-secondary)]">
              {project.description}
            </p>
            {activeCp ? (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2.5">
                <p className="text-xs font-semibold text-emerald-950">
                  Private Walkthrough &amp; Unit Shortlisting
                </p>
                <p className="text-xs leading-relaxed text-emerald-900">
                  Connect directly with <strong>{activeCp.name}</strong> ({activeCp.agencyName}) for
                  site-visit scheduling, payment schedules, and RERA documentation.
                </p>
                <a
                  href={cpDirectWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#166534]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp {cpFirstName} Directly
                </a>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-4">
                <p className="text-xs font-semibold text-[var(--ink-primary)]">
                  Want to benchmark demand or update live availability?
                </p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Open the Developer Campaign Dashboard to inspect the real-time unit heatmap and
                  immutable CP lead-lock ledger.
                </p>
                <Link
                  href={`/dashboard/${project.slug}`}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#151412] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Open Demand Heatmap Dashboard
                </Link>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 lg:col-span-7">
            <p className="tp-eyebrow text-[var(--ink-muted)]">
              {project.industrialSpecs ? '05' : '04'} • Execution &amp; RERA Milestones
            </p>
            <h2 className="mt-1.5 font-serif text-3xl text-[var(--ink-primary)]">
              Construction &amp; Handover Tracker
            </h2>
            <ol className="mt-5 space-y-4">
              {project.progressTimeline.map((item) => (
                <li
                  key={item.phase}
                  className="flex gap-3.5 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-4"
                >
                  <span className="mt-0.5 shrink-0">
                    {item.status === 'completed' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                    ) : item.status === 'in_progress' ? (
                      <Clock3 className="h-5 w-5 text-amber-700" />
                    ) : (
                      <Calendar className="h-5 w-5 text-slate-500" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">{item.phase}</p>
                      <span className="font-mono text-xs text-[var(--ink-muted)]">{item.date}</span>
                    </div>
                    <p className="mt-1 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* SECTION 5: Verified RERA Compliance & Scannable QR Footer */}
        <footer className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div
                className={
                  project.isDemo
                    ? 'inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-900'
                    : 'inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800'
                }
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {project.isDemo
                  ? 'Sample RERA Disclosure (Illustrative Showcase)'
                  : 'RERA Registered & Compliant Digital Disclosure'}
              </div>
              <p className="font-mono text-sm font-semibold text-[var(--ink-primary)]">
                {project.reraNumber}
              </p>
              <p className="max-w-2xl text-sm leading-[1.7] text-[var(--ink-secondary)]">
                {project.isDemo ? (
                  <>
                    Illustrative sample reference showing how LayoutPitch embeds state RERA portals (
                    <a
                      href={project.reraPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {project.reraPortalUrl}
                    </a>
                    ) and scannable verification QRs on live client projects. All sample renders are
                    for illustrative purposes only. Built on{' '}
                    <Link href="/studio" className="font-semibold text-[var(--ink-primary)] underline">
                      LayoutPitch Studio
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    Official state portal:{' '}
                    <a
                      href={project.reraPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {project.reraPortalUrl}
                    </a>
                    . Please verify sanctioned layouts via the scannable RERA QR code. Powered by{' '}
                    <Link href="/studio" className="font-semibold text-[var(--ink-primary)] underline">
                      LayoutPitch
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3 sm:self-center">
              <img
                src={reraQrUrl}
                alt={`RERA verification QR code for ${project.reraNumber}`}
                className="h-20 w-20 rounded bg-white p-1"
              />
              <div className="text-xs">
                <p className="font-semibold text-[var(--ink-primary)]">Scan RERA QR</p>
                <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                  Verify promoter &amp; quarterly progress
                </p>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Sticky Bottom Co-Branded CP / Direct Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-hairline)] bg-[#151412]/95 text-[#F6F4EF] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {activeCp ? (
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-sm font-bold text-white">
                {activeCp.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {activeCp.name} • {activeCp.agencyName}
                </p>
                <p className="truncate font-mono text-[11px] text-[#D6D3CD]">
                  Verified Partner • Leads locked directly to this desk
                </p>
              </div>
            </div>
          ) : (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {project.name} — Direct Campaign Desk
              </p>
              <p className="truncate text-xs text-[#D6D3CD]">
                {availableUnits} live {meta.unitPlural.toLowerCase()} available • Tap any unit on
                the masterplan
              </p>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const firstAvail = units.find((u) => u.status === 'available') || units[0];
                if (firstAvail) handleSelectUnit(firstAvail);
              }}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#151412] hover:bg-[#EAE6DE] transition"
            >
              Unlock Cost Sheet
            </button>
            {activeCp && (
              <a
                href={`https://wa.me/${activeCp.whatsappNumber}?text=${encodeURIComponent(
                  `Hi ${activeCp.name}, I am exploring ${project.name} on your interactive pitch link and would like the cost sheet.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp {activeCp.name.split(' ')[0]}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Native Light-Dismiss Unit Detail Dialog */}
      <UnitDetailDialog
        project={project}
        unit={selectedUnit}
        activeCp={activeCp}
        onClose={() => setSelectedUnit(null)}
        onLeadSubmitted={refreshProjectUnits}
      />

      {/* Native Light-Dismiss CP Co-Brand Link Generator Dialog */}
      <dialog
        ref={cpModalRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby={cpModalTitleId}
        className="tp-dialog"
      >
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-start justify-between border-b border-[var(--border-hairline)] bg-[#FAF9F6] px-6 py-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" /> CP-Safe Co-Branding Engine
              </span>
              <h2 id={cpModalTitleId} className="mt-0.5 font-serif text-2xl text-[var(--ink-primary)]">
                Generate Lead-Locked Partner Links
              </h2>
            </div>
            <button
              type="button"
              onClick={() => cpModalRef.current?.close()}
              aria-label="Close partner link dialog"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <p className="text-sm leading-[1.7] text-[var(--ink-secondary)]">
              Every Channel Partner gets a personalized link displaying <strong>their brand &amp;
              WhatsApp button</strong> while recording a SHA-256 First-Touch Lead Lock (45 days) and
              issuing a Site-Visit Gate Pass QR code.
            </p>

            {/* Existing Registered CPs */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-medium text-[var(--ink-muted)]">
                Verified Channel Partners ({cps.length})
              </h3>
              {cps.map((cp) => {
                const cpUrl = getShareUrl(cp.slug);
                return (
                  <div
                    key={cp.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {cp.name} — {cp.agencyName}
                      </p>
                      <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                        /pitch/{project.slug}/p/{cp.slug} • {cp.reraAgentId}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/pitch/${project.slug}/p/${cp.slug}`}
                        onClick={() => cpModalRef.current?.close()}
                        className="rounded-lg border border-[var(--border-hairline)] bg-white px-2.5 py-1.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
                      >
                        Preview
                      </Link>
                      <button
                        type="button"
                        onClick={() => copyLink(cp.id, cpUrl)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#151412] px-2.5 py-1.5 text-xs font-semibold text-white"
                      >
                        {copiedKey === cp.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 10-Second Instant CP Registration */}
            <form
              onSubmit={handleRegisterCp}
              className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-white p-4"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                <UserPlus className="h-4 w-4" />
                Register a New Channel Partner (10-Second Link Mint)
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Partner Name (e.g. Priya Verma)"
                  value={newCpName}
                  onChange={(e) => setNewCpName(e.target.value)}
                  className="tp-input text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Agency Name (e.g. Verma Estates)"
                  value={newCpAgency}
                  onChange={(e) => setNewCpAgency(e.target.value)}
                  className="tp-input text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="RERA Agent ID"
                  value={newCpRera}
                  onChange={(e) => setNewCpRera(e.target.value)}
                  className="tp-input text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="WhatsApp Phone (+91 ...)"
                  value={newCpPhone}
                  onChange={(e) => setNewCpPhone(e.target.value)}
                  className="tp-input text-xs"
                />
              </div>
              {cpFormError && (
                <p role="alert" className="text-xs font-medium text-amber-800">
                  {cpFormError}
                </p>
              )}
              <button
                type="submit"
                disabled={creatingCp}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {creatingCp ? 'Minting Partner Link...' : 'Mint Verified CP Link'}
              </button>
            </form>
          </div>
        </div>
      </dialog>
    </div>
  );
}
