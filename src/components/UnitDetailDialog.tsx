'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  X,
  Compass,
  ShieldCheck,
  Calculator,
  FileCheck2,
  MessageCircle,
  Flame,
  CheckCircle2,
  Lock,
  Bookmark,
  ExternalLink,
} from 'lucide-react';
import {
  ASSET_TYPE_META,
  formatInrCompact,
  type ChannelPartnerDTO,
  type IntentType,
  type ProjectDTO,
  type UnitDTO,
} from '@/lib/types';
import { useAuth } from './AuthProvider';
import { captureEvent } from '@/lib/analytics';

interface UnitDetailDialogProps {
  project: ProjectDTO;
  unit: UnitDTO | null;
  activeCp: ChannelPartnerDTO | null;
  onClose: () => void;
  onLeadSubmitted?: () => void;
}

interface LeadLockReceipt {
  id: string;
  lockHash: string;
  gatePassCode: string;
  gatePassQrDataUrl: string;
  existingFirstTouchPreserved: boolean;
  attributedTo: {
    name: string;
    agencyName: string;
    reraAgentId: string;
    whatsappNumber: string;
  } | null;
  expiresAt: string;
  whatsappAlert: {
    status: string;
    estimatedCostInr: number;
    recipient: string;
  };
}

export function UnitDetailDialog({
  project,
  unit,
  activeCp,
  onClose,
  onLeadSubmitted,
}: UnitDetailDialogProps) {
  const { isUnitSaved, toggleSaveUnit } = useAuth();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [intentType, setIntentType] = useState<IntentType>('cost_sheet');
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerType, setBuyerType] = useState<'domestic' | 'nri' | 'institutional'>('domestic');
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<LeadLockReceipt | null>(null);

  // Interactive Calculator State
  const [downPaymentPct, setDownPaymentPct] = useState(25);
  const [interestRate, setInterestRate] = useState(8.6);
  const [tenureYears, setTenureYears] = useState(15);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (unit) {
      setReceipt(null);
      setErrorMsg(null);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [unit]);

  // Mandatory Safari fallback for <dialog closedby="any"> per Modern Web Guidance
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);

    const handleBackdropClick = (event: MouseEvent) => {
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
    dialog.addEventListener('click', handleBackdropClick);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [onClose]);

  const meta = ASSET_TYPE_META[project.assetType];
  const priceUnlocked =
    project.visibilityMode === 'full_transparent' || Boolean(receipt);
  const saved = unit ? isUnitSaved(unit.id) : false;

  // Polymorphic Financial Calculation
  const principal = unit ? unit.priceInr * (1 - downPaymentPct / 100) : 0;
  const monthlyRate = interestRate / 12 / 100;
  const months = tenureYears * 12;
  const emi =
    principal > 0 && monthlyRate > 0
      ? (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1)
      : 0;

  const estYieldPct = unit?.attributes.estRentalYield
    ? parseFloat(unit.attributes.estRentalYield)
    : 7.4;
  const estAnnualRent = unit ? (unit.priceInr * estYieldPct) / 100 : 0;

  async function handleBookmark() {
    if (!unit) return;
    setSavingBookmark(true);
    try {
      await toggleSaveUnit(project, unit, `${unit.category} • ${unit.facing}`);
    } finally {
      setSavingBookmark(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!unit) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          unitId: unit.id,
          cpSlug: activeCp?.slug ?? null,
          buyerName,
          buyerPhone,
          buyerEmail,
          buyerType,
          intentType,
          channelSource: activeCp ? 'whatsapp_cp' : 'direct',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not process request.');
        return;
      }

      setReceipt(data);
      captureEvent('lead_lock_submitted', {
        project_slug: project.slug,
        unit_code: unit.code,
        intent_type: intentType,
        buyer_type: buyerType,
        cp_slug: activeCp?.slug ?? null,
        gate_pass_code: data.gatePassCode,
      });
      onLeadSubmitted?.();
    } catch {
      setErrorMsg('Network error. Please retry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      // Declarative light-dismiss per Modern Web Guidance
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      className="tp-dialog"
    >
      {unit && (
        <div className="flex max-h-[90dvh] flex-col">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] bg-[#FAF9F6] px-6 py-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#151412] px-2 py-0.5 font-mono text-xs font-bold text-white">
                  {unit.code}
                </span>
                <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
                  {unit.phase} • {unit.category}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 border border-amber-200">
                  <Flame className="h-3 w-3" /> {unit.viewsCount} views • {unit.eoiCount} EOIs
                </span>
              </div>
              <h2 id={titleId} className="mt-1.5 font-serif text-2xl text-[var(--ink-primary)]">
                {unit.label}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={savingBookmark}
                onClick={handleBookmark}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  saved
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : 'border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-amber-600 text-amber-600' : ''}`} />
                {saved ? 'Shortlisted' : 'Shortlist'}
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close unit details dialog"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {/* Core Metrics Row */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3">
                <p className="text-xs font-medium text-[var(--ink-muted)]">Area</p>
                <p className="mt-0.5 font-mono text-base font-bold">
                  {unit.areaValue.toLocaleString('en-IN')} {unit.areaUnit}
                </p>
                <p className="text-[11px] text-[var(--ink-secondary)]">{unit.dimensions}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3">
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  {project.assetType === 'industrial_park' ? 'Annual Lease' : 'Price Guide'}
                </p>
                {priceUnlocked ? (
                  <>
                    <p className="mt-0.5 font-mono text-base font-bold text-[#15803d]">
                      {formatInrCompact(unit.priceInr)}
                    </p>
                    <p className="text-[11px] text-[var(--ink-secondary)]">{unit.rateLabel}</p>
                  </>
                ) : (
                  <>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-amber-800">
                      <Lock className="h-3.5 w-3.5" /> Gated Cost Sheet
                    </p>
                    <p className="text-[11px] text-[var(--ink-secondary)]">Unlock below in 10s</p>
                  </>
                )}
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3">
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  Orientation
                </p>
                <p className="mt-0.5 text-base font-bold">{unit.facing}</p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {unit.attributes.vastuScore
                    ? `Vastu ${unit.attributes.vastuScore}`
                    : unit.attributes.frontageFt || 'Optimized Access'}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3">
                <p className="text-xs font-medium text-[var(--ink-muted)]">Access</p>
                <p className="mt-0.5 text-sm font-bold leading-snug">{unit.roadWidth}</p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {unit.attributes.plcTag || unit.status.replace('_', ' ')}
                </p>
              </div>
            </div>

            {/* Polymorphic Vertical Specs + Vastu / Industrial Badge Strip */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
                  <Compass className="h-4 w-4 text-[#9a4d1f]" />
                  {project.assetType === 'industrial_park'
                    ? 'Grade-A Technical Specifications'
                    : project.assetType === 'commercial_sco'
                      ? 'SCO Development Rights & Yield Profile'
                      : 'Vastu Orientation & Plot Attributes'}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(unit.attributes).map(([key, val]) => {
                  if (val === false || val === undefined) return null;
                  const labelMap: Record<string, string> = {
                    vastuScore: 'Vastu Score',
                    cornerPlot: 'Corner Plot',
                    parkFacing: 'Park Facing',
                    plcTag: 'PLC Tag',
                    floorsAllowed: 'Floors Allowed',
                    far: 'FAR',
                    estRentalYield: 'Est. Rental Yield',
                    frontageFt: 'Frontage',
                    clearHeightM: 'Clear Height',
                    floorLoad: 'Floor Load',
                    dockLevellers: 'Dock Levellers',
                    solarReady: 'Solar Ready',
                    fm2Flooring: 'FM2 Super-Flat Flooring',
                    powerLoadKva: 'Power Load',
                  };
                  const label =
                    labelMap[key] ||
                    key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
                  return (
                    <span
                      key={key}
                      className="rounded-lg border border-[var(--border-hairline)] bg-[#F6F4EF] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)]"
                    >
                      {typeof val === 'boolean' ? label : `${label}: ${val}`}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Interactive Financial / Yield Calculator */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
                  <Calculator className="h-4 w-4" />
                  {meta.calculatorMode === 'emi'
                    ? 'Indicative EMI & Down-Payment Estimator'
                    : meta.calculatorMode === 'sco_yield'
                      ? 'SCO Rental Yield & Cashflow Estimator'
                      : 'Industrial Lease Commitment Estimator'}
                </span>
                {priceUnlocked && (
                  <button
                    type="button"
                    onClick={() => {
                      const origin =
                        typeof window !== 'undefined' ? window.location.origin : 'https://layoutpitch.com';
                      const pitchUrl = activeCp
                        ? `${origin}/pitch/${project.slug}/p/${activeCp.slug}`
                        : `${origin}/pitch/${project.slug}`;
                      const lines = [
                        `*${project.name} — ${unit.code} Cost Sheet*`,
                        `${project.microMarket}, ${project.city}`,
                        `• Area: ${unit.areaValue.toLocaleString('en-IN')} ${unit.areaUnit} (${unit.dimensions})`,
                        `• Facing: ${unit.facing} • ${unit.roadWidth}`,
                        `• ${project.assetType === 'industrial_park' ? 'Annual Lease' : 'Price Guide'}: ${formatInrCompact(unit.priceInr)} (${unit.rateLabel})`,
                        `• RERA: ${project.reraNumber}`,
                        ...(activeCp
                          ? [`• Presented by: ${activeCp.name}, ${activeCp.agencyName} (RERA ${activeCp.reraAgentId})`]
                          : []),
                        `• Live Masterplan: ${pitchUrl}`,
                      ];
                      window.open(
                        `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`,
                        '_blank',
                        'noopener,noreferrer',
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 transition"
                  >
                    <MessageCircle className="h-3 w-3" /> Share Cost Sheet
                  </button>
                )}
              </div>

              {meta.calculatorMode === 'emi' ? (
                <div className="mt-3 grid gap-4 sm:grid-cols-3">
                  <label className="text-xs text-[var(--ink-secondary)]">
                    Down Payment ({downPaymentPct}%)
                    <input
                      type="range"
                      min={10}
                      max={60}
                      step={5}
                      value={downPaymentPct}
                      onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                      className="mt-1.5 w-full accent-[#151412]"
                    />
                  </label>
                  <label className="text-xs text-[var(--ink-secondary)]">
                    Interest ({interestRate.toFixed(1)}% p.a.)
                    <input
                      type="range"
                      min={7.5}
                      max={11}
                      step={0.1}
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="mt-1.5 w-full accent-[#151412]"
                    />
                  </label>
                  <label className="text-xs text-[var(--ink-secondary)]">
                    Tenure ({tenureYears} yrs)
                    <input
                      type="range"
                      min={5}
                      max={25}
                      step={1}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="mt-1.5 w-full accent-[#151412]"
                    />
                  </label>
                  <div className="sm:col-span-3 flex flex-wrap items-center justify-between rounded-lg bg-white px-3.5 py-2.5 border border-[var(--border-hairline)] text-xs">
                    <span>
                      Est. Monthly EMI:{' '}
                      <strong className="font-mono text-sm text-[var(--ink-primary)]">
                        {priceUnlocked ? formatInrCompact(Math.round(emi)) + '/mo' : 'Unlock price below'}
                      </strong>
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      NRI NRE/NRO Loan LTV up to 80% available
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-white p-3">
                    <p className="text-[var(--ink-muted)]">
                      {meta.calculatorMode === 'sco_yield' ? 'Est. Annual Rent' : 'Monthly Base Rent'}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold">
                      {meta.calculatorMode === 'sco_yield'
                        ? formatInrCompact(Math.round(estAnnualRent))
                        : formatInrCompact(Math.round(unit.priceInr / 12))}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-white p-3">
                    <p className="text-[var(--ink-muted)]">
                      {meta.calculatorMode === 'sco_yield' ? 'Target Gross Yield' : 'Annual Lease Value'}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-[#0f6a62]">
                      {meta.calculatorMode === 'sco_yield'
                        ? `${estYieldPct.toFixed(1)}% p.a.`
                        : formatInrCompact(unit.priceInr)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-white p-3">
                    <p className="text-[var(--ink-muted)]">Standard Escalation</p>
                    <p className="mt-0.5 font-mono text-sm font-bold">5% Annual / 15% / 3yr</p>
                  </div>
                </div>
              )}
            </div>

            {/* Lead-Lock & Cost Sheet / Digital EOI Flow */}
            {receipt ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      {receipt.existingFirstTouchPreserved
                        ? 'Existing First-Touch Lead Lock Preserved'
                        : 'Cryptographic Lead Lock & Gate Pass Issued'}
                    </span>
                    <h3 className="mt-1 font-sans font-semibold tracking-[-0.01em] text-lg text-[#151412]">
                      Cost Sheet Unlocked for {unit.code} ({formatInrCompact(unit.priceInr)})
                    </h3>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      WhatsApp utility alert dispatched to{' '}
                      <strong>{receipt.whatsappAlert.recipient}</strong> (~₹
                      {receipt.whatsappAlert.estimatedCostInr}/msg). Valid 45 days until{' '}
                      {new Date(receipt.expiresAt).toLocaleDateString('en-IN')}.
                    </p>
                  </div>
                  <img
                    src={receipt.gatePassQrDataUrl}
                    alt={`Site Visit Gate Pass QR ${receipt.gatePassCode}`}
                    className="h-24 w-24 shrink-0 rounded-lg border border-emerald-200 bg-white p-1"
                  />
                </div>

                <div className="grid gap-2.5 rounded-xl border border-emerald-200 bg-white p-3.5 text-xs sm:grid-cols-3">
                  <div>
                    <p className="text-[var(--ink-muted)]">Site-Visit Gate Pass</p>
                    <p className="font-mono font-bold text-[#151412]">{receipt.gatePassCode}</p>
                  </div>
                  <div>
                    <p className="text-[var(--ink-muted)]">Attribution Partner</p>
                    <p className="font-semibold text-[#151412]">
                      {receipt.attributedTo
                        ? `${receipt.attributedTo.name} (${receipt.attributedTo.agencyName})`
                        : 'Direct Developer Desk'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[var(--ink-muted)]">SHA-256 Lock Hash</p>
                    <p className="truncate font-mono text-[11px] text-[#57534E]">
                      {receipt.lockHash}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const origin =
                        typeof window !== 'undefined' ? window.location.origin : 'https://layoutpitch.com';
                      const pitchUrl = activeCp
                        ? `${origin}/pitch/${project.slug}/p/${activeCp.slug}`
                        : `${origin}/pitch/${project.slug}`;
                      const verifyUrl = `${origin}/verify/${encodeURIComponent(receipt.gatePassCode)}`;
                      const lines = [
                        `*${project.name} — ${unit.code} Cost Sheet & Gate Pass*`,
                        `${project.microMarket}, ${project.city}`,
                        `• Size: ${unit.areaValue.toLocaleString('en-IN')} ${unit.areaUnit} (${unit.dimensions})`,
                        `• Facing: ${unit.facing} • ${unit.roadWidth}`,
                        `• ${project.assetType === 'industrial_park' ? 'Annual Lease' : 'Price Guide'}: ${formatInrCompact(unit.priceInr)} (${unit.rateLabel})`,
                        `• RERA: ${project.reraNumber}`,
                        `• Site-Visit Gate Pass: ${receipt.gatePassCode}`,
                        `• Verify Pass: ${verifyUrl}`,
                        `• Live Masterplan: ${pitchUrl}`,
                      ];
                      window.open(
                        `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`,
                        '_blank',
                        'noopener,noreferrer',
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] transition"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Share Cost Sheet on WhatsApp
                  </button>
                  <Link
                    href={`/verify/${encodeURIComponent(receipt.gatePassCode)}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-50 transition"
                  >
                    Open Gate Pass Verification
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-sans font-semibold tracking-[-0.01em] text-lg text-[var(--ink-primary)]">
                    Unlock Cost Sheet, Book Site Visit or Submit EOI
                  </h3>
                  {activeCp && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" /> Lead-Locked to {activeCp.agencyName}
                    </span>
                  )}
                </div>

                {/* Intent Selector */}
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'cost_sheet', label: 'Unlock Cost Sheet' },
                      { id: 'site_visit', label: 'Site Visit Pass' },
                      { id: 'digital_eoi', label: 'Digital EOI' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setIntentType(opt.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        intentType === opt.id
                          ? 'border-[#151412] bg-[#151412] text-white'
                          : 'border-[var(--border-hairline)] bg-[#FAF9F6] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="tp-buyer-name" className="block text-xs font-semibold">
                      Full Name
                    </label>
                    <span id="tp-name-hint" className="block text-[11px] text-[var(--ink-muted)] mb-1">
                      Required for site-visit gate pass
                    </span>
                    <input
                      id="tp-buyer-name"
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      aria-describedby="tp-name-hint"
                      placeholder="e.g. Rohan Mehta"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="tp-input"
                    />
                    <div className="tp-error-msg">Error: Enter at least 2 characters.</div>
                  </div>

                  <div>
                    <label htmlFor="tp-buyer-phone" className="block text-xs font-semibold">
                      WhatsApp / Mobile Number
                    </label>
                    <span id="tp-phone-hint" className="block text-[11px] text-[var(--ink-muted)] mb-1">
                      Include country code for NRI (+91 / +971 / +1)
                    </span>
                    <input
                      id="tp-buyer-phone"
                      type="tel"
                      required
                      pattern="[+0-9\s\-]{8,18}"
                      autoComplete="tel"
                      aria-describedby="tp-phone-hint"
                      placeholder="+91 98450 00000"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className="tp-input"
                    />
                    <div className="tp-error-msg">Error: Enter a valid 8–15 digit phone number.</div>
                  </div>

                  <div>
                    <label htmlFor="tp-buyer-email" className="block text-xs font-semibold">
                      Email Address
                    </label>
                    <span id="tp-email-hint" className="block text-[11px] text-[var(--ink-muted)] mb-1">
                      Format: you@company.com
                    </span>
                    <input
                      id="tp-buyer-email"
                      type="email"
                      required
                      autoComplete="email"
                      aria-describedby="tp-email-hint"
                      placeholder="rohan@company.com"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      className="tp-input"
                    />
                    <div className="tp-error-msg">
                      Error: Enter an email address in the format you@example.com.
                    </div>
                  </div>

                  <div>
                    <label htmlFor="tp-buyer-type" className="block text-xs font-semibold">
                      Buyer Profile
                    </label>
                    <span className="block text-[11px] text-[var(--ink-muted)] mb-1">
                      Tailors tax/escrow &amp; payment plan
                    </span>
                    <select
                      id="tp-buyer-type"
                      value={buyerType}
                      onChange={(e) =>
                        setBuyerType(e.target.value as 'domestic' | 'nri' | 'institutional')
                      }
                      className="tp-input"
                    >
                      <option value="domestic">Domestic End-User / Investor</option>
                      <option value="nri">NRI / Overseas Buyer (FEMA / NRE)</option>
                      <option value="institutional">Corporate Occupier / Family Office</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    required
                    checked={dpdpConsent}
                    onChange={(e) => setDpdpConsent(e.target.checked)}
                    className="mt-0.5 accent-[#151412]"
                  />
                  <span>
                    I consent under the <strong>DPDP Act</strong> to receive the live Cost Sheet and
                    Site-Visit Gate Pass on WhatsApp from{' '}
                    {activeCp ? `${activeCp.agencyName} & ` : ''}
                    {project.developerName}.
                  </span>
                </label>

                {errorMsg && (
                  <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#151412] px-4 py-3 text-sm font-semibold text-white hover:bg-[#2c2a27] disabled:opacity-60 transition"
                >
                  {intentType === 'digital_eoi' ? (
                    <FileCheck2 className="h-4 w-4" />
                  ) : (
                    <MessageCircle className="h-4 w-4" />
                  )}
                  {submitting
                    ? 'Issuing Lead Lock & Gate Pass...'
                    : intentType === 'digital_eoi'
                      ? `Submit Trackable Digital EOI for ${unit.code}`
                      : intentType === 'site_visit'
                        ? `Generate WhatsApp Site-Visit Pass for ${unit.code}`
                        : `Unlock Live Cost Sheet for ${unit.code}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
