'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  Droplets,
  ShieldCheck,
  Truck,
  Building2,
  Calculator,
  ArrowUpRight,
  CheckCircle2,
  Flame,
  Cpu,
  Sliders,
} from 'lucide-react';
import type { IndustrialCorridorSpecs, ProjectDTO, UnitDTO } from '@/lib/types';

type SpecTab = 'utilities' | 'civil' | 'compliance' | 'fitout';

interface OccupierUseCase {
  id: '3pl' | 'ev_auto' | 'cold_chain' | 'light_mfg';
  label: string;
  recommendedPowerPer10k: number; // kVA per 10,000 sq.ft
  docksPer10k: number;
  fitOutWindowReady: string;
  fitOutWindowBts: string;
  keyNote: string;
}

const USE_CASES: OccupierUseCase[] = [
  {
    id: '3pl',
    label: '3PL & E-Commerce Fulfillment',
    recommendedPowerPer10k: 35,
    docksPer10k: 1.2,
    fitOutWindowReady: '30–45 days on ready Block A bays',
    fitOutWindowBts: '6–8 months on Phase 2 BTS pads',
    keyNote: 'Optimized for 6-tier VNA racking, cross-docking, and high daily fleet turnaround.',
  },
  {
    id: 'ev_auto',
    label: 'Auto & EV Component Assembly',
    recommendedPowerPer10k: 95,
    docksPer10k: 0.9,
    fitOutWindowReady: '45–60 days with crane/busbar fit-out',
    fitOutWindowBts: '7–9 months custom BTS shell',
    keyNote: 'High-load MSEDCL HT feeders, 6 T/sqm FM2 slabs, and 24×7 three-shift industrial zoning.',
  },
  {
    id: 'cold_chain',
    label: 'Cold-Chain & Pharma Distribution',
    recommendedPowerPer10k: 110,
    docksPer10k: 1.1,
    fitOutWindowReady: '60–75 days with insulated chamber fit-out',
    fitOutWindowBts: '8–10 months temperature-controlled BTS',
    keyNote: '100% DG sync backup, dock shelters/levellers, and positive-pressure clean staging bays.',
  },
  {
    id: 'light_mfg',
    label: 'Precision Light Manufacturing',
    recommendedPowerPer10k: 80,
    docksPer10k: 0.8,
    fitOutWindowReady: '45–60 days with compressed-air & ETP tie-in',
    fitOutWindowBts: '7–9 months custom utility trenching',
    keyNote: 'Pre-piped ZLD/ETP connections, solar net-metering, and heavy M40 container apron.',
  },
];

export function IndustrialUtilitySpecLayer({
  project,
  specs,
  units,
  onSelectUnit,
}: {
  project: ProjectDTO;
  specs: IndustrialCorridorSpecs;
  units: UnitDTO[];
  onSelectUnit: (unit: UnitDTO) => void;
}) {
  const [activeTab, setActiveTab] = useState<SpecTab>('utilities');
  const [useCaseId, setUseCaseId] = useState<OccupierUseCase['id']>('3pl');
  const [requiredSqft, setRequiredSqft] = useState<number>(60000);
  const [requiredKva, setRequiredKva] = useState<number>(350);

  const activeUseCase = USE_CASES.find((u) => u.id === useCaseId) || USE_CASES[0];

  const estimator = useMemo(() => {
    const monthlyBaseRentInr = requiredSqft * specs.baseRentPerSqftInr;
    const monthlyCamInr = requiredSqft * specs.camPerSqftInr;
    const totalMonthlyInr = monthlyBaseRentInr + monthlyCamInr;
    const estDocks = Math.max(2, Math.round((requiredSqft / 10000) * activeUseCase.docksPer10k));
    const suggestedKva = Math.max(
      100,
      Math.round(((requiredSqft / 10000) * activeUseCase.recommendedPowerPer10k) / 25) * 25,
    );

    // Match available/upcoming units closest to requested footprint
    const candidateUnits = units
      .filter((u) => u.status === 'available' || u.status === 'upcoming')
      .map((u) => ({
        unit: u,
        diff: Math.abs(u.areaValue - requiredSqft),
      }))
      .sort((a, b) => a.diff - b.diff)
      .slice(0, 3)
      .map((item) => item.unit);

    return {
      monthlyBaseRentLakhs: (monthlyBaseRentInr / 100000).toFixed(1),
      monthlyCamLakhs: (monthlyCamInr / 100000).toFixed(1),
      totalMonthlyLakhs: (totalMonthlyInr / 100000).toFixed(1),
      estDocks,
      suggestedKva,
      candidateUnits,
    };
  }, [requiredSqft, specs.baseRentPerSqftInr, specs.camPerSqftInr, activeUseCase, units]);

  const handleSelectUseCase = (uc: OccupierUseCase) => {
    setUseCaseId(uc.id);
    const syncedKva = Math.min(
      1500,
      Math.max(150, Math.round(((requiredSqft / 10000) * uc.recommendedPowerPer10k) / 50) * 50),
    );
    setRequiredKva(syncedKva);
  };

  return (
    <section id="industrial-specs" className="scroll-mt-20 space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              03 • Plug-and-Play Industrial Corridor &amp; Utility Specs
            </p>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
              <Zap className="h-3 w-3" />
              {specs.iilbClusterTag}
            </span>
          </div>
          <h2 className="font-serif text-3xl text-[var(--ink-primary)] sm:text-4xl">
            Engineering Readiness &amp; Occupier Fit-Out Matrix
          </h2>
          <p className="max-w-2xl text-sm text-[var(--ink-secondary)]">
            {specs.freightAccessSummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {project.corridorSlug && (
            <Link
              href={`/corridors/${project.corridorSlug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
            >
              <Building2 className="h-3.5 w-3.5 text-[#15803D]" />
              Open {specs.corridorName} Corridor Brief
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Top 4 Executive Utility KPI Tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              HT Power Capacity
            </span>
            <Zap className="h-4 w-4 text-amber-700" />
          </div>
          <p className="mt-1.5 font-serif text-2xl text-[var(--ink-primary)]">
            {specs.sanctionedPowerMva}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
            Dual feeder + 100% DG sync ready
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Water &amp; ZLD Trunk
            </span>
            <Droplets className="h-4 w-4 text-blue-700" />
          </div>
          <p className="mt-1.5 font-serif text-2xl text-[var(--ink-primary)]">
            {specs.waterCapacityKld}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
            MIDC line + STP / ETP tie-in ready
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Fleet Apron &amp; Docks
            </span>
            <Truck className="h-4 w-4 text-[#15803D]" />
          </div>
          <p className="mt-1.5 font-serif text-2xl text-[var(--ink-primary)]">
            {specs.apronWidthM}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
            M40 heavy concrete • 40ft container turn
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Fire &amp; ESG Standard
            </span>
            <Flame className="h-4 w-4 text-red-700" />
          </div>
          <p className="mt-1.5 font-serif text-2xl text-[var(--ink-primary)]">
            {specs.fireSystemSpec}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">{specs.esgCertification}</p>
        </div>
      </div>

      {/* Main Tabbed Engineering & Fit-Out Panel */}
      <div className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-white shadow-xs">
        {/* Tab Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[#FAF9F6] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Industrial engineering specifications">
            {[
              { id: 'utilities' as const, label: 'Plug-and-Play Utilities', icon: Zap },
              { id: 'civil' as const, label: 'Civil, Slab & Dock Specs', icon: Cpu },
              { id: 'compliance' as const, label: 'Fire, ESG & Approvals', icon: ShieldCheck },
              { id: 'fitout' as const, label: 'Occupier Fit-Out & Rent Estimator', icon: Calculator },
            ].map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-[#151412] text-white shadow-xs'
                      : 'border border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            {project.isDemo
              ? 'Illustrative Park Engineering Sheet'
              : specs.plugAndPlayGrade}
          </span>
        </div>

        {/* Tab Panel Body */}
        <div className="p-5 sm:p-7">
          {activeTab === 'utilities' && (
            <div className="grid gap-4 md:grid-cols-2">
              {specs.utilities.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {item.label}
                    </span>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                      Plug-and-Play
                    </span>
                  </div>
                  <p className="mt-1.5 font-serif text-2xl text-[var(--ink-primary)]">
                    {item.value}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'civil' && (
            <div className="grid gap-4 md:grid-cols-2">
              {specs.civilSpecs.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-5"
                >
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {item.label}
                  </span>
                  <p className="mt-1.5 font-serif text-2xl text-[var(--ink-primary)]">
                    {item.value}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'compliance' && (
            <div className="grid gap-4 md:grid-cols-2">
              {specs.compliances.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                        {item.authority}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" />
                        {item.status === 'ready'
                          ? 'Commissioned & Ready'
                          : item.status === 'pre_certified'
                            ? 'Pre-Certified'
                            : 'Available on Fit-Out'}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl text-[var(--ink-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'fitout' && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left Interactive Controls */}
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    <Sliders className="h-3.5 w-3.5" /> 1. Select Occupier Operations Profile
                  </label>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {USE_CASES.map((uc) => {
                      const selected = uc.id === useCaseId;
                      return (
                        <button
                          key={uc.id}
                          type="button"
                          onClick={() => handleSelectUseCase(uc)}
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                            selected
                              ? 'border-[#151412] bg-[#151412] text-white'
                              : 'border-[var(--border-hairline)] bg-[#FAF9F6] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                          }`}
                        >
                          {uc.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                    {activeUseCase.keyNote}
                  </p>
                </div>

                {/* Space & Power Sliders */}
                <div className="grid gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-4 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="sqft-slider" className="font-semibold text-[var(--ink-primary)]">
                        Target Leasable Area
                      </label>
                      <span className="font-mono font-bold text-[#15803D]">
                        {requiredSqft.toLocaleString('en-IN')} sq.ft
                      </span>
                    </div>
                    <input
                      id="sqft-slider"
                      type="range"
                      min={25000}
                      max={150000}
                      step={5000}
                      value={requiredSqft}
                      onChange={(e) => setRequiredSqft(Number(e.target.value))}
                      className="mt-2.5 w-full accent-[#151412]"
                    />
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-[var(--ink-muted)]">
                      <span>25,000 sf</span>
                      <span>150,000 sf</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="kva-slider" className="font-semibold text-[var(--ink-primary)]">
                        Estimated Power Load
                      </label>
                      <span className="font-mono font-bold text-amber-800">{requiredKva} kVA</span>
                    </div>
                    <input
                      id="kva-slider"
                      type="range"
                      min={150}
                      max={1500}
                      step={50}
                      value={requiredKva}
                      onChange={(e) => setRequiredKva(Number(e.target.value))}
                      className="mt-2.5 w-full accent-[#151412]"
                    />
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-[var(--ink-muted)]">
                      <span>150 kVA</span>
                      <span>Recommended: {estimator.suggestedKva} kVA</span>
                    </div>
                  </div>
                </div>

                {/* Matching Live Bays inside this Park */}
                <div className="space-y-2.5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    Closest Matching Bays in {project.name} (Click to Inspect &amp; Lock Cost Sheet)
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {estimator.candidateUnits.map((unit) => (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => onSelectUnit(unit)}
                        className="rounded-xl border border-[var(--border-hairline)] bg-white p-3.5 text-left transition hover:border-[#151412] hover:bg-[#FAF9F6]"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-xs font-bold text-[var(--ink-primary)]">
                            {unit.code}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                              unit.status === 'available'
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {unit.status === 'available' ? 'Ready' : 'Phase 2 BTS'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-medium text-[var(--ink-primary)]">
                          {unit.areaValue.toLocaleString('en-IN')} {unit.areaUnit}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                          {unit.attributes.dockLevellers || 'Custom docks'} •{' '}
                          {unit.attributes.powerLoadKva || 'HT Ready'}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Dark Executive Summary Card */}
              <div className="flex flex-col justify-between rounded-2xl bg-[#151412] p-6 text-[#F6F4EF] lg:col-span-5">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    Indicative Monthly Occupancy Estimate
                  </span>

                  <div>
                    <p className="font-serif text-4xl text-white">
                      ₹{estimator.totalMonthlyLakhs} L
                      <span className="ml-1.5 font-sans text-sm font-normal text-[#D6D3CD]">
                        / month
                      </span>
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#A8A29E]">
                      Base Rent ₹{estimator.monthlyBaseRentLakhs}L (₹{specs.baseRentPerSqftInr}/sf)
                      + CAM ₹{estimator.monthlyCamLakhs}L (₹{specs.camPerSqftInr}/sf)
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-y border-white/10 py-4 text-xs">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#A8A29E]">
                        Dock Allocation
                      </p>
                      <p className="mt-1 font-semibold text-white">
                        {estimator.estDocks} Hydraulic Docks
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#A8A29E]">
                        Power Provision
                      </p>
                      <p className="mt-1 font-semibold text-emerald-300">
                        {requiredKva} kVA Sanctionable
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#A8A29E]">
                        Estimated Go-Live Readiness
                      </p>
                      <p className="mt-1 font-medium text-white">
                        {activeUseCase.fitOutWindowReady} • {activeUseCase.fitOutWindowBts}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = estimator.candidateUnits[0] || units[0];
                      if (target) onSelectUnit(target);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#151412] hover:bg-[#EAE6DE] transition"
                  >
                    Request Technical Spec Pack &amp; Bay Quote
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <p className="text-center font-mono text-[10px] text-[#A8A29E]">
                    {project.isDemo
                      ? 'Indicative benchmark estimate for illustrative planning'
                      : 'Custom BTS & lock-in schedules confirmed on formal term sheet'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
