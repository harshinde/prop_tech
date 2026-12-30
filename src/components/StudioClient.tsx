'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Sparkles,
  FileText,
  Pentagon,
  Rocket,
  RotateCcw,
  Save,
  CheckCircle2,
  ExternalLink,
  Inbox,
  MessageCircle,
  Upload,
} from 'lucide-react';
import {
  ASSET_TYPE_META,
  formatInrCompact,
  type AssetType,
  type PolygonPoint,
  type ProjectDTO,
  type UnitDTO,
} from '@/lib/types';
import { AuthButton } from './AuthButton';
import { useAuth } from './AuthProvider';
import { LayoutPitchMark } from './LayoutPitchLogo';

interface StudioProjectItem {
  project: ProjectDTO;
  units: UnitDTO[];
}

const SAMPLE_BROCHURES: Record<
  AssetType,
  { title: string; brochure: string; csv: string }
> = {
  plotted_estate: {
    title: 'Sample Plotted Brochure (Goa / Alibaug)',
    brochure: `Project: Palmcrest Ridge Villas
Developer: Konkan Heritage Estates
City: Goa
RERA Number: PRGO08260194
Possession: Q1 2028
Total Area: 11 Acres gated hillside villa plots in Assagao, North Goa. Underground cabling, 12m paved internal roads, infinity lap pool clubhouse, and clear sanad titles tailored for Mumbai, Delhi, and NRI second-home buyers.`,
    csv: `code,area,unit,price,facing,status,dimensions
V-01,3500,sq.ft,42000000,East,available,50x70 ft
V-02,3200,sq.ft,38400000,North-East,available,40x80 ft
V-03,2800,sq.ft,32200000,North,on_hold,40x70 ft
V-04,3000,sq.ft,34500000,West,available,50x60 ft`,
  },
  commercial_sco: {
    title: 'Sample Commercial SCO Brochure (Noida Expressway)',
    brochure: `Project: Meridian 142 High-Street SCO
Developer: NorthStar Commercial Realty
City: Noida
RERA Number: UPRERAPRJ884120
Possession: Q3 2028
Total Area: 4.5 Acres freehold Shop-cum-Office plots directly on Noida-Greater Noida Expressway near Sector 142 Metro. B+G+4 development rights, 2.5 FAR, zero-step retail boulevard, and 7.8% projected rental yield.`,
    csv: `code,area,unit,price,facing,status,dimensions
S-01,180,sq.yd,99000000,East,available,25x65 ft
S-02,150,sq.yd,81000000,North,available,22x61 ft
S-03,200,sq.yd,116000000,North-East,on_hold,28x64 ft
S-04,150,sq.yd,79500000,West,available,22x61 ft`,
  },
  industrial_park: {
    title: 'Sample Warehousing Park Brochure (Hosur / Bengaluru)',
    brochure: `Project: AeroLink Logistics Park Hosur
Developer: Southern Corridor Industrial REIT
City: Bengaluru
RERA Number: TN/01/Building/0491/2026
Possession: Q4 2027
Total Area: 26 Acres Grade-A warehousing & EV manufacturing park off NH-44 near Hosur. 12.5m clear height, FM2 6T/sqm flooring, 14 hydraulic dock levellers per block, rooftop solar readiness, and 30m M40 concrete aprons.`,
    csv: `code,area,unit,price,facing,status,dimensions
B-01,85000,sq.ft,34680000,Dual-Road,available,75x105 m
B-02,110000,sq.ft,44880000,East,available,80x128 m
B-03,70000,sq.ft,28560000,North,on_hold,70x93 m`,
  },
};

export interface StudioCorridorContext {
  slug: string;
  name: string;
  shortName: string;
  state: string;
  city: string;
}

interface B2BInquiryItem {
  id: string;
  referenceCode: string;
  name: string;
  role: string;
  companyName: string;
  projectOrPortfolio: string;
  city: string;
  contactPhone: string;
  contactEmail: string;
  track: string;
  corridorSlug: string;
  sourcePath: string;
  notes: string;
  status: string;
  createdAt: string;
}

export function StudioClient({
  projectsBundle,
  initialVertical,
  corridorContext,
}: {
  projectsBundle: StudioProjectItem[];
  initialVertical?: AssetType;
  corridorContext?: StudioCorridorContext | null;
}) {
  const router = useRouter();
  const { ensureAuthHeaders } = useAuth();
  const [tab, setTab] = useState<'ingest' | 'mapper' | 'inquiries'>('ingest');

  // Admin Inbound B2B Inquiries State
  const [inquiries, setInquiries] = useState<B2BInquiryItem[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [inquiriesError, setInquiriesError] = useState<string | null>(null);

  async function loadInquiries() {
    setLoadingInquiries(true);
    setInquiriesError(null);
    try {
      const headers = await ensureAuthHeaders();
      if (!headers) {
        setInquiriesError('Sign in with your admin Google account to view inbound inquiries.');
        return;
      }
      const res = await fetch('/api/inquiries', { headers });
      const data = await res.json();
      if (!res.ok) {
        setInquiriesError(data.error || 'Sign in with your admin Google account to view inquiries.');
        return;
      }
      setInquiries(data.inquiries || []);
    } catch (err) {
      setInquiriesError(
        err instanceof Error ? err.message : 'Unable to load inquiries right now.',
      );
    } finally {
      setLoadingInquiries(false);
    }
  }

  // AI Brochure Ingestion State
  const startingVertical: AssetType = initialVertical ?? 'plotted_estate';
  const [assetTypeHint, setAssetTypeHint] = useState<AssetType>(startingVertical);
  const [brochureText, setBrochureText] = useState(SAMPLE_BROCHURES[startingVertical].brochure);
  const [csvText, setCsvText] = useState(SAMPLE_BROCHURES[startingVertical].csv);
  const [extracting, setExtracting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [draft, setDraft] = useState<Record<string, unknown> | null>(null);
  const [engineLabel, setEngineLabel] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);

  // Interactive Polygon Mapper State
  const [selectedProjIdx, setSelectedProjIdx] = useState(0);
  const activeBundle = projectsBundle[selectedProjIdx] ?? projectsBundle[0];
  const [mappedUnits, setMappedUnits] = useState<UnitDTO[]>(activeBundle?.units ?? []);
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    activeBundle?.units[0]?.id ?? '',
  );
  const [draftPoints, setDraftPoints] = useState<PolygonPoint[]>([]);
  const [savingPoly, setSavingPoly] = useState(false);
  const [polySavedMsg, setPolySavedMsg] = useState<string | null>(null);
  const [masterplanOverrides, setMasterplanOverrides] = useState<Record<string, string>>({});
  const [uploadingPlan, setUploadingPlan] = useState(false);
  const [planUploadMsg, setPlanUploadMsg] = useState<string | null>(null);

  const selectedUnit = mappedUnits.find((u) => u.id === selectedUnitId) ?? mappedUnits[0];
  const activeMasterplanUrl =
    masterplanOverrides[activeBundle.project.id] ?? activeBundle.project.masterplanImageUrl;

  async function compressMasterplanImage(file: File): Promise<string> {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not decode image file.'));
        el.src = objectUrl;
      });
      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable in this browser.');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      let dataUrl = canvas.toDataURL('image/webp', 0.82);
      if (!dataUrl.startsWith('data:image/webp') || dataUrl.length > 740_000) {
        dataUrl = canvas.toDataURL('image/jpeg', 0.78);
      }
      if (dataUrl.length > 740_000) {
        dataUrl = canvas.toDataURL('image/jpeg', 0.62);
      }
      return dataUrl;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function handleMasterplanUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      setPlanUploadMsg('Please select a PNG, JPG, or WebP masterplan image.');
      return;
    }
    setUploadingPlan(true);
    setPlanUploadMsg(null);
    try {
      const authHeaders = await ensureAuthHeaders();
      if (!authHeaders) {
        setPlanUploadMsg('Sign in with Google to upload a project masterplan.');
        return;
      }
      const compressedDataUrl = await compressMasterplanImage(file);
      const res = await fetch(`/api/projects/${activeBundle.project.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          masterplanImageUrl: compressedDataUrl,
          masterplanMode: 'aerial_overlay',
        }),
      });
      if (res.ok) {
        setMasterplanOverrides((prev) => ({
          ...prev,
          [activeBundle.project.id]: compressedDataUrl,
        }));
        setPlanUploadMsg('Masterplan synced live to pitch & polygon canvas.');
      } else {
        const err = await res.json().catch(() => ({}));
        setPlanUploadMsg(err.error || 'Owner or admin sign-in required to update masterplan.');
      }
    } catch {
      setPlanUploadMsg('Could not process that image. Please try a smaller PNG or JPG.');
    } finally {
      setUploadingPlan(false);
    }
  }

  const loadPreset = (type: AssetType) => {
    setAssetTypeHint(type);
    setBrochureText(SAMPLE_BROCHURES[type].brochure);
    setCsvText(SAMPLE_BROCHURES[type].csv);
    setDraft(null);
    setPublishError(null);
  };

  async function handleExtract() {
    setExtracting(true);
    setPublishError(null);
    try {
      const res = await fetch('/api/studio/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brochureText, csvText, assetTypeHint }),
      });
      if (res.ok) {
        const data = await res.json();
        setDraft(data.draft);
        setEngineLabel(data.engine);
      } else {
        const text = await res.text();
        setPublishError(`Extraction failed (HTTP ${res.status}): ${text.slice(0, 120)}`);
      }
    } catch {
      setPublishError('Network error while extracting brochure. Please retry.');
    } finally {
      setExtracting(false);
    }
  }

  async function handlePublishDraft() {
    if (!draft) return;
    setPublishing(true);
    setPublishError(null);
    try {
      const authHeaders = await ensureAuthHeaders();
      if (!authHeaders) {
        setPublishError('Sign in with Google to publish your live interactive pitch.');
        return;
      }
      const uniqueSlug = `${String(draft.slug)}-${Math.floor(100 + Math.random() * 899)}`;
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ ...draft, slug: uniqueSlug }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPublishError(data.error || 'Could not publish project');
        return;
      }
      router.push(`/pitch/${data.slug}`);
    } finally {
      setPublishing(false);
    }
  }

  const handleProjectSwitch = (idx: number) => {
    setSelectedProjIdx(idx);
    const nextBundle = projectsBundle[idx];
    setMappedUnits(nextBundle.units);
    setSelectedUnitId(nextBundle.units[0]?.id ?? '');
    setDraftPoints([]);
    setPolySavedMsg(null);
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000);
    setDraftPoints((prev) => [...prev, [x, y]]);
    setPolySavedMsg(null);
  };

  async function handleSavePolygon() {
    if (!selectedUnit || draftPoints.length < 3) return;
    setSavingPoly(true);
    try {
      const authHeaders = await ensureAuthHeaders();
      if (!authHeaders) {
        setPolySavedMsg('Sign in with Google (owner/admin) to save polygon geometry.');
        return;
      }
      const res = await fetch(`/api/units/${selectedUnit.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ polygonPoints: draftPoints }),
      });
      if (res.ok) {
        setMappedUnits((prev) =>
          prev.map((u) =>
            u.id === selectedUnit.id ? { ...u, polygonPoints: draftPoints } : u,
          ),
        );
        setDraftPoints([]);
        setPolySavedMsg(`Saved live polygon for ${selectedUnit.code}`);
      } else {
        const err = await res.json().catch(() => ({}));
        setPolySavedMsg(err.error || 'Owner or admin access required.');
      }
    } finally {
      setSavingPoly(false);
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/92 backdrop-blur-md">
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
                LayoutPitch Studio &amp; Masterplan Mapper
              </h1>
              <p className="text-xs text-[var(--ink-muted)]">
                Sanctioned CAD layouts &amp; CSV inventory → Live Interactive Pitch in minutes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AuthButton />
            <div className="flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white p-1">
              <button
                type="button"
                onClick={() => setTab('ingest')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === 'ingest' ? 'bg-[#151412] text-white' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" /> 1. Brochure &amp; Sheet Intake
              </button>
              <button
                type="button"
                onClick={() => setTab('mapper')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === 'mapper' ? 'bg-[#151412] text-white' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Pentagon className="h-3.5 w-3.5" /> 2. Polygon Mapper
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('inquiries');
                  loadInquiries();
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === 'inquiries' ? 'bg-[#151412] text-white' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Inbox className="h-3.5 w-3.5" /> 3. B2B Inquiries
              </button>
            </div>
          </div>
        </div>
      </header>

      {corridorContext && (
        <div className="border-b border-emerald-200 bg-emerald-50/90">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-emerald-950 sm:px-6">
            <span>
              <strong>Corridor Context Loaded:</strong> {corridorContext.name} (
              {corridorContext.city}, {corridorContext.state}) —{' '}
              <strong>{ASSET_TYPE_META[assetTypeHint].label}</strong> template ready below.
            </span>
            <Link
              href={`/corridors/${corridorContext.slug}`}
              className="font-semibold text-emerald-900 underline underline-offset-4"
            >
              ← Back to {corridorContext.shortName} Brief
            </Link>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        {tab === 'ingest' ? (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Input Column */}
            <div className="space-y-5 lg:col-span-6">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-4">
                <div>
                  <span className="tp-eyebrow text-[var(--ink-muted)]">
                    Demo-First Sales Accelerator
                  </span>
                  <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
                    Ingest Brochure &amp; Inventory
                  </h2>
                  <p className="mt-1 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                    Load any vertical preset below or paste an Indian builder’s PDF brochure copy
                    and Excel/CSV inventory sheet to scaffold a live interactive pitch.
                  </p>
                </div>

                {/* Vertical Sample Presets */}
                <div className="flex flex-wrap gap-2">
                  {(['plotted_estate', 'commercial_sco', 'industrial_park'] as const).map(
                    (type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => loadPreset(type)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                          assetTypeHint === type
                            ? 'border-[#151412] bg-[#151412] text-white'
                            : 'border-[var(--border-hairline)] bg-[#FAF9F6] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        {ASSET_TYPE_META[type].shortLabel} Preset
                      </button>
                    ),
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="brochure-input" className="block text-xs font-semibold">
                    Brochure Copy / PDF Text Extract
                  </label>
                  <textarea
                    id="brochure-input"
                    rows={6}
                    value={brochureText}
                    onChange={(e) => setBrochureText(e.target.value)}
                    className="tp-input font-mono text-sm leading-[1.7]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="csv-input" className="block text-xs font-semibold">
                    Inventory Sheet (CSV: code, area, unit, price_inr, facing, status, dimensions)
                  </label>
                  <textarea
                    id="csv-input"
                    rows={5}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    className="tp-input font-mono text-sm leading-[1.7]"
                  />
                </div>

                {publishError && (
                  <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                    {publishError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={extracting}
                  onClick={handleExtract}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#151412] px-4 py-3 text-sm font-semibold text-white hover:bg-[#2c2a27] disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {extracting ? 'Parsing Brochure & Auto-Mapping Grid...' : 'Extract & Scaffold Live Pitch'}
                </button>
              </div>
            </div>

            {/* Right Preview & Publish Column */}
            <div className="lg:col-span-6">
              {draft ? (
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Extracted via {engineLabel}
                      </span>
                      <h3 className="mt-2 font-sans font-semibold tracking-[-0.01em] text-2xl text-[var(--ink-primary)]">
                        {String(draft.name)}
                      </h3>
                      <p className="text-xs text-[var(--ink-secondary)]">
                        {String(draft.developerName)} • {String(draft.city)}, {String(draft.state)} •{' '}
                        <span className="font-mono">{String(draft.reraNumber)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3">
                      <p className="text-[var(--ink-muted)]">Detected Vertical</p>
                      <p className="mt-0.5 font-semibold">
                        {ASSET_TYPE_META[draft.assetType as AssetType].label}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3">
                      <p className="text-[var(--ink-muted)]">Possession &amp; Extent</p>
                      <p className="mt-0.5 font-semibold">{String(draft.possessionTimeline)}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[var(--ink-muted)]">
                      Auto-Mapped Inventory ({(draft.units as Array<Record<string, unknown>>).length}{' '}
                      Units Ready)
                    </p>
                    <div className="space-y-1.5">
                      {(draft.units as Array<Record<string, unknown>>).map((u) => (
                        <div
                          key={String(u.code)}
                          className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[#FAF9F6] px-3 py-2 text-xs"
                        >
                          <span className="font-mono font-bold">{String(u.code)}</span>
                          <span>
                            {Number(u.areaValue).toLocaleString('en-IN')} {String(u.areaUnit)} •{' '}
                            {String(u.facing)}
                          </span>
                          <span className="font-mono font-semibold text-emerald-800">
                            {formatInrCompact(Number(u.priceInr))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={publishing}
                    onClick={handlePublishDraft}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                  >
                    <Rocket className="h-4 w-4" />
                    {publishing
                      ? 'Publishing Live Pitch URL...'
                      : 'Publish Live Interactive Pitch Now'}
                  </button>
                </div>
              ) : (
                <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-hairline)] bg-white/70 p-8 text-center">
                  <Sparkles className="h-8 w-8 text-[var(--ink-muted)]" />
                  <h3 className="mt-3 font-sans font-semibold tracking-[-0.01em] text-xl text-[var(--ink-primary)]">
                    Structured Pitch Preview Appears Here
                  </h3>
                  <p className="mt-1.5 max-w-sm text-sm leading-[1.7] text-[var(--ink-secondary)]">
                    Click <strong>Extract &amp; Scaffold Live Pitch</strong> to convert raw
                    brochure copy &amp; CSV rows into a live, RERA-ready Interactive Masterplan
                    ready to share over WhatsApp.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : tab === 'mapper' ? (
          /* Visual Interactive Polygon Mapper */
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-4">
                <div>
                  <span className="text-xs font-medium text-[var(--ink-muted)]">
                    Interactive Geometry Binding
                  </span>
                  <h2 className="mt-1 font-serif text-2xl text-[var(--ink-primary)]">
                    Edit Masterplan Polygons
                  </h2>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    Select any project &amp; unit, click 3+ corner vertices on the aerial canvas,
                    and save directly to the live pitch.
                  </p>
                </div>

                <div>
                  <label htmlFor="studio-project" className="block text-xs font-semibold mb-1">
                    Project
                  </label>
                  <select
                    id="studio-project"
                    value={selectedProjIdx}
                    onChange={(e) => {
                      handleProjectSwitch(Number(e.target.value));
                      setPlanUploadMsg(null);
                    }}
                    className="tp-input text-xs"
                  >
                    {projectsBundle.map((b, i) => (
                      <option key={b.project.id} value={i}>
                        {b.project.name} ({ASSET_TYPE_META[b.project.assetType].shortLabel})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Upload Real Sanctioned Masterplan / CAD Image */}
                <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[#FAF9F6] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ink-primary)]">
                      Masterplan / CAD Canvas Image
                    </span>
                    <label
                      htmlFor="studio-masterplan-upload"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1 text-[11px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
                    >
                      <Upload className="h-3 w-3" />
                      {uploadingPlan ? 'Uploading...' : 'Upload Plan'}
                    </label>
                    <input
                      id="studio-masterplan-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={uploadingPlan}
                      onChange={handleMasterplanUpload}
                      className="sr-only"
                    />
                  </div>
                  <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
                    Upload a sanctioned CAD layout or drone shot (PNG/JPG/WebP) to replace the base
                    canvas and trace real plot boundaries.
                  </p>
                  {planUploadMsg && (
                    <p className="text-[11px] font-medium text-emerald-800">{planUploadMsg}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="studio-unit" className="block text-xs font-semibold mb-1">
                    Target Unit / Plot / Bay
                  </label>
                  <select
                    id="studio-unit"
                    value={selectedUnit?.id ?? ''}
                    onChange={(e) => {
                      setSelectedUnitId(e.target.value);
                      setDraftPoints([]);
                      setPolySavedMsg(null);
                    }}
                    className="tp-input text-xs"
                  >
                    {mappedUnits.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.code} — {u.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3 text-xs">
                  <p className="font-semibold text-[var(--ink-primary)]">
                    New Vertices Placed: <span className="font-mono">{draftPoints.length}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                    Click directly on the canvas to trace {selectedUnit?.code}’s boundary.
                  </p>
                </div>

                {polySavedMsg && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> {polySavedMsg}
                  </p>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftPoints([])}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-white px-3.5 py-2 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Clear
                  </button>
                  <button
                    type="button"
                    disabled={draftPoints.length < 3 || savingPoly}
                    onClick={handleSavePolygon}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#151412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27] disabled:opacity-45"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savingPoly ? 'Saving...' : `Save ${selectedUnit?.code} Polygon`}
                  </button>
                </div>

                <Link
                  href={`/pitch/${activeBundle.project.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)] underline underline-offset-4"
                >
                  Open {activeBundle.project.name} Live Pitch <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#141413] shadow-sm">
                <img
                  src={activeMasterplanUrl}
                  alt={`${activeBundle.project.name} studio polygon canvas`}
                  className="h-full w-full object-cover select-none"
                  draggable={false}
                />
                <svg
                  viewBox="0 0 1000 1000"
                  preserveAspectRatio="none"
                  onClick={handleCanvasClick}
                  className="absolute inset-0 h-full w-full cursor-crosshair"
                >
                  {mappedUnits.map((u) => {
                    const isActive = u.id === selectedUnit?.id;
                    const pts = u.polygonPoints.map(([x, y]) => `${x},${y}`).join(' ');
                    return (
                      <polygon
                        key={u.id}
                        points={pts}
                        fill={isActive ? 'rgba(245, 158, 11, 0.45)' : 'rgba(255, 255, 255, 0.14)'}
                        stroke={isActive ? '#fef08a' : 'rgba(255,255,255,0.5)'}
                        strokeWidth={isActive ? 3.5 : 1.5}
                      />
                    );
                  })}

                  {/* Draft Polygon Preview */}
                  {draftPoints.length >= 2 && (
                    <polygon
                      points={draftPoints.map(([x, y]) => `${x},${y}`).join(' ')}
                      fill="rgba(16, 185, 129, 0.45)"
                      stroke="#34d399"
                      strokeWidth={3.5}
                    />
                  )}
                  {draftPoints.map(([x, y], idx) => (
                    <circle
                      key={`${x}-${y}-${idx}`}
                      cx={x}
                      cy={y}
                      r={7}
                      fill="#ffffff"
                      stroke="#059669"
                      strokeWidth={3}
                    />
                  ))}
                </svg>
              </div>
            </div>
          </div>
        ) : (
          /* Admin Inbound B2B Inquiries Inbox */
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
              <div>
                <p className="tp-eyebrow text-[#15803D]">
                  Admin Lead Inbox • Pricing &amp; Corridor Funnel
                </p>
                <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
                  Inbound B2B Pilot &amp; Demo Inquiries
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Live developer, mandate house, IPC, and channel partner requests submitted via{' '}
                  <Link href="/pricing" className="font-semibold text-[var(--ink-primary)] underline">
                    /pricing
                  </Link>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={loadInquiries}
                disabled={loadingInquiries}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27] disabled:opacity-60"
              >
                <Inbox className="h-3.5 w-3.5" />
                {loadingInquiries ? 'Refreshing...' : 'Refresh Inquiries'}
              </button>
            </div>

            {inquiriesError ? (
              <div
                role="alert"
                className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950"
              >
                <p className="font-semibold">{inquiriesError}</p>
                <p className="mt-1 text-xs text-amber-900">
                  Use the <strong>Sign in with Google</strong> button in the header with your admin
                  account, then click <strong>Refresh Inquiries</strong>.
                </p>
              </div>
            ) : loadingInquiries && inquiries.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-10 text-center text-xs text-[var(--ink-muted)]">
                Loading inbound B2B inquiries...
              </div>
            ) : inquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] bg-white p-10 text-center">
                <Inbox className="mx-auto h-7 w-7 text-[var(--ink-muted)]" />
                <h3 className="mt-2 font-sans font-semibold tracking-[-0.01em] text-xl text-[var(--ink-primary)]">
                  Ready for Your First Inbound Inquiry
                </h3>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Share{' '}
                  <Link href="/pricing" className="font-semibold underline">
                    /pricing
                  </Link>{' '}
                  or any Corridor Brief—every submitted request appears here automatically.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {inquiries.map((inq) => {
                  const cleanPhone = inq.contactPhone.replace(/[^\d]/g, '');
                  const waHref = cleanPhone
                    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Hi ${inq.name}, thanks for reaching out to LayoutPitch regarding ${inq.companyName}. Happy to walk you through a live interactive preview!`,
                      )}`
                    : null;
                  return (
                    <article
                      key={inq.id}
                      className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#15803D]">
                              {inq.referenceCode}
                            </span>
                            <span className="rounded-full bg-[#FAF9F6] border border-[var(--border-hairline)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--ink-primary)]">
                              {inq.track.replace('_', ' ')}
                            </span>
                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                              {inq.role.replace('_', ' ')}
                            </span>
                          </div>
                          <h3 className="font-sans font-semibold tracking-[-0.01em] text-xl text-[var(--ink-primary)]">
                            {inq.name} — {inq.companyName}
                          </h3>
                          <p className="text-xs text-[var(--ink-secondary)]">
                            {inq.city}
                            {inq.projectOrPortfolio ? ` • ${inq.projectOrPortfolio}` : ''}
                            {inq.sourcePath ? ` • Source: ${inq.sourcePath}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              WhatsApp {inq.contactPhone}
                            </a>
                          )}
                          {inq.contactEmail && (
                            <a
                              href={`mailto:${inq.contactEmail}`}
                              className="rounded-full border border-[var(--border-hairline)] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                            >
                              {inq.contactEmail}
                            </a>
                          )}
                        </div>
                      </div>

                      {inq.notes && (
                        <p className="mt-3 rounded-xl bg-[#FAF9F6] p-3 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                          {inq.notes}
                        </p>
                      )}

                      <p className="mt-3 font-mono text-[10px] text-[var(--ink-muted)]">
                        Submitted: {new Date(inq.createdAt).toLocaleString('en-IN')}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
