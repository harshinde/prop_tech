'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ExternalLink,
  Flame,
  TrendingUp,
  ShieldCheck,
  Printer,
  Eye,
  FileCheck2,
  Users,
  Sliders,
  AlertTriangle,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import {
  ASSET_TYPE_META,
  formatInrCompact,
  type ChannelPartnerDTO,
  type EoiStatus,
  type LeadLockDTO,
  type ProjectDTO,
  type UnitDTO,
  type UnitStatus,
  type VisibilityMode,
} from '@/lib/types';
import { InteractiveMasterplan } from './InteractiveMasterplan';
import { AuthButton } from './AuthButton';
import { useAuth } from './AuthProvider';
import { LayoutPitchMark } from './LayoutPitchLogo';
import { Breadcrumbs } from './Breadcrumbs';

interface DashboardClientProps {
  initialProject: ProjectDTO;
  initialUnits: UnitDTO[];
  initialLeadCount: number;
  channelPartners: ChannelPartnerDTO[];
  channelBreakdown: Record<string, number>;
}

const CHANNEL_LABELS: Record<string, string> = {
  whatsapp_cp: 'WhatsApp Channel Partners',
  meta_ads: 'Meta Vision Clips / Ads',
  portal: 'Portals (99acres / MagicBricks)',
  qr_hoarding: 'Site Fence / Hoarding QR',
  direct: 'Direct / Website Embed',
};

export function DashboardClient({
  initialProject,
  initialUnits,
  initialLeadCount,
  channelPartners,
  channelBreakdown,
}: DashboardClientProps) {
  const { user, signIn, ensureAuthHeaders, getOptionalAuthHeaders } = useAuth();
  const [project, setProject] = useState(initialProject);
  const [units, setUnits] = useState(initialUnits);
  const [leads, setLeads] = useState<LeadLockDTO[]>([]);
  const [leadCount, setLeadCount] = useState(initialLeadCount);
  const [canManage, setCanManage] = useState(false);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [savingNotice, setSavingNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const meta = ASSET_TYPE_META[project.assetType];

  // Fetch private lead locks & management permission once signed in
  useEffect(() => {
    let cancelled = false;
    async function loadProtectedData() {
      if (!user) {
        setLeads([]);
        setCanManage(false);
        return;
      }
      const headers = await getOptionalAuthHeaders();
      const res = await fetch(`/api/projects/${project.slug}`, { headers });
      if (!res.ok || cancelled) return;
      const data = await res.json();
      if (cancelled) return;
      setCanManage(Boolean(data.canManage));
      setLeads(data.leadLocks || []);
      if (typeof data.leadCount === 'number') setLeadCount(data.leadCount);
      if (Array.isArray(data.units)) setUnits(data.units);
    }
    loadProtectedData().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, project.slug, getOptionalAuthHeaders]);

  const sortedByDemand = useMemo(
    () => [...units].sort((a, b) => b.demandScore - a.demandScore),
    [units],
  );

  const hottestUnits = sortedByDemand.slice(0, 3);
  const coldestAvailable = sortedByDemand
    .filter((u) => u.status === 'available')
    .slice(-2)
    .reverse();

  const totalViews = units.reduce((acc, u) => acc + u.viewsCount, 0);
  const totalInquiries = units.reduce((acc, u) => acc + u.inquiriesCount, 0);
  const totalEois = units.reduce((acc, u) => acc + u.eoiCount, 0);
  const totalChannelEvents = Math.max(
    1,
    Object.values(channelBreakdown).reduce((a, b) => a + b, 0),
  );

  const flashNotice = (msg: string) => {
    setAuthError(null);
    setSavingNotice(msg);
    setTimeout(() => setSavingNotice((cur) => (cur === msg ? null : cur)), 2600);
  };

  async function handleVisibilityChange(mode: VisibilityMode) {
    const headers = await ensureAuthHeaders();
    if (!headers) return;
    const prevMode = project.visibilityMode;
    setProject((p) => ({ ...p, visibilityMode: mode }));
    const res = await fetch(`/api/projects/${project.slug}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({ visibilityMode: mode }),
    });
    if (res.ok) {
      flashNotice(`Visibility synced live to "${mode.replace(/_/g, ' ')}"`);
    } else {
      setProject((p) => ({ ...p, visibilityMode: prevMode }));
      const err = await res.json().catch(() => ({}));
      setAuthError(err.error || 'Admin or project owner sign-in required to change visibility.');
    }
  }

  async function handleUnitStatusChange(unitId: string, status: UnitStatus) {
    const headers = await ensureAuthHeaders();
    if (!headers) return;
    const prevUnits = units;
    setUnits((prev) => prev.map((u) => (u.id === unitId ? { ...u, status } : u)));
    const res = await fetch(`/api/units/${unitId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      flashNotice('Live masterplan & all CP links updated instantly');
    } else {
      setUnits(prevUnits);
      const err = await res.json().catch(() => ({}));
      setAuthError(err.error || 'Admin or project owner sign-in required to modify live inventory.');
    }
  }

  async function handleEoiStatusChange(leadId: string, eoiStatus: EoiStatus) {
    const headers = await ensureAuthHeaders();
    if (!headers) return;
    const prevLeads = leads;
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, eoiStatus } : l)));
    const res = await fetch('/api/leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({ id: leadId, eoiStatus }),
    });
    if (res.ok) {
      flashNotice(`EOI tracker updated to "${eoiStatus}"`);
    } else {
      setLeads(prevLeads);
      const err = await res.json().catch(() => ({}));
      setAuthError(err.error || 'Admin or project owner sign-in required.');
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/92 backdrop-blur-md print:static">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Hub
            </Link>
            <LayoutPitchMark className="hidden h-7 w-7 shrink-0 sm:block" />
            <div>
              <h1 className="font-serif text-xl text-[var(--ink-primary)]">
                {project.name} — Campaign Intelligence
              </h1>
              <p className="text-xs text-[var(--ink-muted)]">
                {project.developerName} • {meta.label} • {project.city}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            {savingNotice && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" /> {savingNotice}
              </span>
            )}
            <AuthButton />
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3.5 py-1.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
            >
              <Printer className="h-3.5 w-3.5" /> Vendor Report PDF
            </button>
            <Link
              href={`/pitch/${project.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2c2a27]"
            >
              Live Pitch <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 pt-8 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Studio', href: '/studio' },
            { label: project.name, href: `/pitch/${project.slug}` },
            { label: 'Demand Dashboard' },
          ]}
        />
        {authError && (
          <div
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950"
          >
            {authError}
          </div>
        )}

        {/* KPI Overview Strip */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span>Unit-Level Views</span>
              <Eye className="h-4 w-4" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[var(--ink-primary)]">
              {totalViews.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-xs text-emerald-700 font-medium">Real-time masterplan telemetry</p>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span>Unit Inquiries</span>
              <Flame className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[var(--ink-primary)]">
              {totalInquiries}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {((totalInquiries / Math.max(1, totalViews)) * 100).toFixed(1)}% unit-to-inquiry rate
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span>Trackable Digital EOIs</span>
              <FileCheck2 className="h-4 w-4 text-emerald-700" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[var(--ink-primary)]">{totalEois}</p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Across {units.filter((u) => u.eoiCount > 0).length} high-demand {meta.unitPlural.toLowerCase()}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span>Protected CP Lead Locks</span>
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[var(--ink-primary)]">
              {leadCount}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {channelPartners.length} verified partners connected
            </p>
          </div>
        </section>

        {/* Live Demand Heatmap + Automated Pricing Signals */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="tp-eyebrow text-[var(--ink-muted)]">
                  Visual Demand Intelligence
                </p>
                <h2 className="font-serif text-3xl text-[var(--ink-primary)]">
                  Live {meta.unitNoun} Demand Heatmap
                </h2>
              </div>
              <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-medium text-amber-900">
                Price &amp; release off real demand, not gut feel
              </span>
            </div>

            <InteractiveMasterplan
              project={project}
              units={units}
              mode="heatmap"
              selectedUnitId={selectedUnitId}
              onSelectUnit={(u) => setSelectedUnitId(u.id)}
            />
          </div>

          <div className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#9a4d1f]" />
                <h3 className="font-sans font-semibold tracking-[-0.01em] text-lg text-[var(--ink-primary)]">
                  Pricing &amp; Release Signals
                </h3>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-medium text-emerald-800">
                  Peak Demand — Candidate for PLC Uplift
                </p>
                {hottestUnits.map((u) => (
                  <div
                    key={u.id}
                    className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-[#151412]">
                      <span>
                        {u.code} ({u.facing})
                      </span>
                      <span className="font-mono text-emerald-800">
                        {u.viewsCount} views • {u.eoiCount} EOIs
                      </span>
                    </div>
                    <p className="mt-1 text-[var(--ink-secondary)]">
                      {u.category} • {formatInrCompact(u.priceInr)} — demand score {u.demandScore}
                    </p>
                  </div>
                ))}
              </div>

              {coldestAvailable.length > 0 && (
                <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-3.5">
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-amber-800">
                    <AlertTriangle className="h-3.5 w-3.5" /> Needs Attention — Low Traction
                  </p>
                  {coldestAvailable.map((u) => (
                    <div
                      key={u.id}
                      className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-[#151412]">
                        <span>
                          {u.code} ({u.facing})
                        </span>
                        <span className="font-mono text-amber-900">
                          {u.viewsCount} views • {u.inquiriesCount} inq.
                        </span>
                      </div>
                      <p className="mt-1 text-[var(--ink-secondary)]">
                        Consider CP incentive kicker or flexible payment plan highlight.
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[var(--ink-primary)]" />
                <h3 className="font-sans font-semibold tracking-[-0.01em] text-lg text-[var(--ink-primary)]">
                  Transparency &amp; Pricing Mode
                </h3>
              </div>
              <p className="text-xs text-[var(--ink-secondary)]">
                Switch instantly across the public pitch and all CP co-branded links:
              </p>
              <div className="space-y-2">
                {(
                  [
                    {
                      id: 'status_gated_pricing',
                      title: 'Status Live + Gated Cost Sheet (Recommended)',
                      desc: 'Shows live availability; unlocks pricing after buyer lead-lock.',
                    },
                    {
                      id: 'full_transparent',
                      title: 'Full Live Pricing & Availability',
                      desc: 'Best for institutional SCO, warehousing, and NRI launches.',
                    },
                    {
                      id: 'curated_scarcity',
                      title: 'Curated Release Tranches',
                      desc: 'Displays selective phase availability while keeping full stock internal.',
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleVisibilityChange(opt.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      project.visibilityMode === opt.id
                        ? 'border-[#151412] bg-[#F6F4EF]'
                        : 'border-[var(--border-hairline)] bg-white hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[var(--ink-primary)]">{opt.title}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[var(--ink-primary)]" />
                <h3 className="font-sans font-semibold tracking-[-0.01em] text-lg text-[var(--ink-primary)]">
                  Channel Attribution
                </h3>
              </div>
              <div className="space-y-2.5">
                {Object.entries(channelBreakdown)
                  .sort((a, b) => b[1] - a[1])
                  .map(([key, count]) => {
                    const pct = Math.round((count / totalChannelEvents) * 100);
                    return (
                      <div key={key} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="font-medium text-[var(--ink-primary)]">
                            {CHANNEL_LABELS[key] || key}
                          </span>
                          <span className="font-mono text-[var(--ink-secondary)]">
                            {pct}% ({count})
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                          <div
                            className="h-full rounded-full bg-[#151412]"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </section>

        {/* Live Inventory Management Table */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="tp-eyebrow text-[var(--ink-muted)]">
                Single Source of Truth
              </p>
              <h2 className="font-serif text-3xl text-[var(--ink-primary)]">
                Live {meta.unitNoun} Inventory &amp; Demand Ledger
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              Change status once — syncs instantly across masterplan, embeds &amp; all CP links.
            </p>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="inventory-table-caption"
            className="tp-table-wrapper"
          >
            <table className="tp-table">
              <caption id="inventory-table-caption" className="visually-hidden">
                Live unit inventory status and demand telemetry for {project.name}
              </caption>
              <thead>
                <tr>
                  <th>{meta.unitNoun}</th>
                  <th>Category &amp; Area</th>
                  <th>Facing</th>
                  <th>Price / Lease</th>
                  <th>Views / Cost Sheets / EOIs</th>
                  <th>Demand Score</th>
                  <th>Live Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedByDemand.map((u) => (
                  <tr
                    key={u.id}
                    className={selectedUnitId === u.id ? 'bg-amber-50/50' : undefined}
                  >
                    <th scope="row" className="font-mono">
                      {u.code}
                    </th>
                    <td data-label="Category & Area">
                      <span className="font-medium">{u.category}</span>{' '}
                      <span className="text-[var(--ink-muted)]">
                        ({u.areaValue.toLocaleString('en-IN')} {u.areaUnit})
                      </span>
                    </td>
                    <td data-label="Facing">{u.facing}</td>
                    <td data-label="Price" className="font-mono font-semibold">
                      {formatInrCompact(u.priceInr)}
                    </td>
                    <td data-label="Engagement" className="font-mono text-xs">
                      {u.viewsCount} / {u.costSheetCount} / {u.eoiCount}
                    </td>
                    <td data-label="Demand Score">
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-xs font-bold">
                        {u.demandScore}
                      </span>
                    </td>
                    <td data-label="Live Status">
                      <select
                        aria-label={`Live status for ${u.code}`}
                        value={u.status}
                        onChange={(e) =>
                          handleUnitStatusChange(u.id, e.target.value as UnitStatus)
                        }
                        className="rounded-lg border border-[var(--border-hairline)] bg-white px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="available">Available</option>
                        <option value="on_hold">Fast Filling / Hold</option>
                        <option value="sold">Sold / Leased</option>
                        <option value="upcoming">Phase 2 Upcoming</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Protected CP Lead-Lock & Trackable EOI Ledger */}
        <section className="space-y-3">
          <div>
            <p className="tp-eyebrow text-[var(--ink-muted)]">
              Zero-Dispute Attribution Ledger
            </p>
            <h2 className="font-serif text-3xl text-[var(--ink-primary)]">
              CP Lead Locks, Gate Passes &amp; Trackable EOIs
            </h2>
          </div>

          {canManage ? (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="leads-table-caption"
              className="tp-table-wrapper"
            >
              <table className="tp-table">
                <caption id="leads-table-caption" className="visually-hidden">
                  Cryptographic First-Touch Channel Partner Lead Locks and EOI Status for {project.name}
                </caption>
                <thead>
                  <tr>
                    <th>Buyer</th>
                    <th>Unit</th>
                    <th>Attributed Partner (45d Lock)</th>
                    <th>Gate Pass</th>
                    <th>Lock Hash (SHA-256)</th>
                    <th>EOI Pipeline</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <th scope="row">
                        <div>
                          <p className="font-semibold text-[var(--ink-primary)]">{lead.buyerName}</p>
                          <p className="font-mono text-[11px] font-normal text-[var(--ink-muted)]">
                            {lead.buyerPhone} • {lead.buyerType.toUpperCase()}
                          </p>
                        </div>
                      </th>
                      <td data-label="Unit" className="font-mono font-semibold">
                        {lead.unitCode || 'General'}
                      </td>
                      <td data-label="Attributed Partner">
                        {lead.cpName ? (
                          <div>
                            <p className="font-medium text-emerald-800">{lead.cpAgency}</p>
                            <p className="text-[11px] text-[var(--ink-muted)]">{lead.cpName}</p>
                          </div>
                        ) : (
                          <span className="text-xs text-[var(--ink-secondary)]">Direct Developer</span>
                        )}
                      </td>
                      <td data-label="Gate Pass" className="font-mono text-xs font-bold">
                        {lead.gatePassCode}
                      </td>
                      <td data-label="Lock Hash" className="font-mono text-[11px] text-[var(--ink-muted)]">
                        {lead.lockHash}
                      </td>
                      <td data-label="EOI Status">
                        <select
                          aria-label={`EOI stage for ${lead.buyerName}`}
                          value={lead.eoiStatus}
                          onChange={(e) =>
                            handleEoiStatusChange(lead.id, e.target.value as EoiStatus)
                          }
                          className="rounded-lg border border-[var(--border-hairline)] bg-white px-2.5 py-1 text-xs font-semibold capitalize"
                        >
                          <option value="sent">Sent</option>
                          <option value="opened">Opened</option>
                          <option value="signed">Signed</option>
                          <option value="submitted">Submitted</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-white p-8 text-center">
              <Lock className="h-6 w-6 text-[var(--ink-muted)]" />
              <h3 className="mt-3 font-sans font-semibold tracking-[-0.01em] text-xl text-[var(--ink-primary)]">
                {leadCount} Protected Buyer Lead Locks on File
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-[1.7] text-[var(--ink-secondary)]">
                Buyer contact details, SHA-256 attribution hashes, and EOI pipeline controls are
                protected. Sign in with an authorized developer or admin Google account to inspect
                and manage leads.
              </p>
              {!user && (
                <button
                  type="button"
                  onClick={signIn}
                  className="mt-4 rounded-full bg-[#151412] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                >
                  Sign in with Google
                </button>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
