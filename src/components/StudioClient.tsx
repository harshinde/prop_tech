'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  FolderKanban,
  Inbox,
  Layers,
  MapPin,
  MessageCircle,
  Pentagon,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  ShieldCheck,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  ASSET_TYPE_META,
  formatInrCompact,
  type AssetType,
  type ChannelPartnerDTO,
  type PolygonPoint,
  type ProjectDTO,
  type UnitDTO,
} from '@/lib/types';
import { AuthButton } from './AuthButton';
import { useAuth } from './AuthProvider';
import { LayoutPitchMark } from './LayoutPitchLogo';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';
import { captureEvent } from '@/lib/analytics';

export type StudioPersona = 'developer' | 'mandate_house' | 'channel_partner';

interface StudioProjectItem {
  project: ProjectDTO;
  units: UnitDTO[];
  ownerId: string;
}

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

const ADMIN_EMAIL = 'harshinde@gmail.com';
const PERSONA_STORAGE_KEY = 'layoutpitch_studio_persona_v1';

const PERSONA_OPTIONS: {
  id: StudioPersona;
  title: string;
  subtitle: string;
  badge: string;
  bullets: string[];
  icon: typeof Building2;
}[] = [
  {
    id: 'developer',
    title: 'Developer / Promoter',
    subtitle: 'Launch and manage your project’s interactive masterplan & live availability.',
    badge: 'Project Owner',
    bullets: [
      'Guided 3-step launch wizard (no brochure paste required)',
      'Upload sanctioned CAD or aerial masterplan & trace clickable plots',
      'Publish a dedicated layoutpitch.com/pitch URL for WhatsApp & ads',
    ],
    icon: Building2,
  },
  {
    id: 'mandate_house',
    title: 'Mandate House / IPC',
    subtitle: 'Run multi-project launches with live demand heatmaps & broker attribution.',
    badge: 'Portfolio & Campaigns',
    bullets: [
      'Manage multiple developer mandates from one campaign desk',
      'Jump straight into unit-level demand heatmaps & PLC signals',
      'Equip partner networks with 45-day lead-locked pitch links',
    ],
    icon: FolderKanban,
  },
  {
    id: 'channel_partner',
    title: 'Channel Partner / Broker',
    subtitle: 'Share co-branded project links with your own contact bar & Gate Pass QRs.',
    badge: 'Partner Desk',
    bullets: [
      'Zero CAD or polygon setup — ready to share in 30 seconds',
      'Mint your verified RERA partner link for every active launch',
      '45-day first-touch buyer attribution & WhatsApp share cards',
    ],
    icon: Users,
  },
];

const STARTER_CSV: Record<AssetType, string> = {
  plotted_estate: `code,area,unit,price,facing,status,dimensions
P-01,3200,sq.ft,28500000,East,available,40x80 ft
P-02,2400,sq.ft,20800000,North,available,40x60 ft
P-03,2600,sq.ft,22600000,North-East,on_hold,40x65 ft
P-04,2400,sq.ft,19800000,West,available,40x60 ft`,
  commercial_sco: `code,area,unit,price,facing,status,dimensions
SCO-01,180,sq.yd,99000000,East,available,25x65 ft
SCO-02,150,sq.yd,81000000,North,available,22x61 ft
SCO-03,200,sq.yd,116000000,North-East,on_hold,28x64 ft
SCO-04,150,sq.yd,79500000,West,available,22x61 ft`,
  industrial_park: `code,area,unit,price,facing,status,dimensions
BAY-01,85000,sq.ft,34680000,Dual-Road,available,75x105 m
BAY-02,110000,sq.ft,44880000,East,available,80x128 m
BAY-03,70000,sq.ft,28560000,North,on_hold,70x93 m`,
};

const CITY_GEO: Record<string, { lat: number; lng: number; state: string }> = {
  bengaluru: { lat: 13.22, lng: 77.71, state: 'Karnataka' },
  bangalore: { lat: 13.22, lng: 77.71, state: 'Karnataka' },
  gurugram: { lat: 28.41, lng: 76.98, state: 'Haryana' },
  gurgaon: { lat: 28.41, lng: 76.98, state: 'Haryana' },
  pune: { lat: 18.75, lng: 73.85, state: 'Maharashtra' },
  hyderabad: { lat: 17.44, lng: 78.38, state: 'Telangana' },
  mumbai: { lat: 19.07, lng: 72.87, state: 'Maharashtra' },
  goa: { lat: 15.55, lng: 73.76, state: 'Goa' },
  alibaug: { lat: 18.64, lng: 72.87, state: 'Maharashtra' },
  noida: { lat: 28.47, lng: 77.5, state: 'Uttar Pradesh' },
  chennai: { lat: 12.84, lng: 80.15, state: 'Tamil Nadu' },
  ahmedabad: { lat: 22.25, lng: 72.19, state: 'Gujarat' },
  dholera: { lat: 22.25, lng: 72.19, state: 'Gujarat' },
};

function parseCsvRows(csvText: string, assetType: AssetType) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  return lines.slice(1).map((line, idx) => {
    const cols = line.split(',').map((c) => c.trim());
    const code = cols[0] || `U-${idx + 1}`;
    const areaValue =
      Number(cols[1]) ||
      (assetType === 'industrial_park' ? 50000 : assetType === 'commercial_sco' ? 160 : 2400);
    const areaUnit = cols[2] || (assetType === 'commercial_sco' ? 'sq.yd' : 'sq.ft');
    const priceInr =
      Number(cols[3]) || (assetType === 'commercial_sco' ? 85000000 : 22000000);
    const facing = cols[4] || 'East';
    const rawStatus = (cols[5] || 'available').toLowerCase();
    const status: 'available' | 'on_hold' | 'sold' | 'upcoming' =
      rawStatus === 'sold' || rawStatus === 'on_hold' || rawStatus === 'upcoming'
        ? rawStatus
        : 'available';

    const colIdx = idx % 4;
    const rowIdx = Math.floor(idx / 4);
    const x1 = 140 + colIdx * 185;
    const y1 = 240 + rowIdx * 175;
    const x2 = x1 + 155;
    const y2 = y1 + 135;

    return {
      code,
      label: `${code} • ${facing} Facing`,
      phase: 'Phase 1',
      category:
        assetType === 'industrial_park'
          ? 'Grade-A Bay'
          : assetType === 'commercial_sco'
            ? 'Freehold SCO'
            : 'Villa Plot',
      status,
      areaValue,
      areaUnit,
      dimensions: cols[6] || (assetType === 'plotted_estate' ? '40 × 60 ft' : 'Standard Spec'),
      priceInr,
      rateLabel:
        assetType === 'industrial_park'
          ? '₹34 / sq.ft / mo'
          : `₹${Math.round(priceInr / Math.max(areaValue, 1)).toLocaleString('en-IN')} / ${areaUnit}`,
      facing,
      roadWidth: assetType === 'industrial_park' ? '30m Concrete Apron' : '40 ft Boulevard',
      attributes:
        assetType === 'industrial_park'
          ? { clearHeightM: '12.5m', floorLoad: '6 T/sqm', dockLevellers: '10 Hydraulic' }
          : assetType === 'commercial_sco'
            ? { floorsAllowed: 'B + G + 4', far: '2.5', estRentalYield: '7.4%' }
            : { vastuScore: '9.5/10', cornerPlot: idx % 4 === 0 },
      polygonPoints: [
        [x1, y1],
        [x2, y1],
        [x2, y2],
        [x1, y2],
      ] as [number, number][],
    };
  });
}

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

export function StudioClient({
  projectsBundle,
  channelPartners,
  initialVertical,
  corridorContext,
  initialPickRole = false,
}: {
  projectsBundle: StudioProjectItem[];
  channelPartners: ChannelPartnerDTO[];
  initialVertical?: AssetType;
  corridorContext?: StudioCorridorContext | null;
  initialPickRole?: boolean;
}) {
  const router = useRouter();
  const { user, ensureAuthHeaders, getOptionalAuthHeaders } = useAuth();
  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL;

  // Persona state (null = show calm 3-card onboarding selector)
  const [persona, setPersona] = useState<StudioPersona | null>(
    corridorContext || initialVertical ? 'developer' : null,
  );
  const [showPersonaPicker, setShowPersonaPicker] = useState(initialPickRole);

  // Active sub-view inside Developer / Mandate workspace
  const [view, setView] = useState<'workspace' | 'create' | 'mapper' | 'inquiries'>(
    corridorContext || initialVertical ? 'create' : 'workspace',
  );

  // Hydrate saved persona from localStorage and Firestore profile
  useEffect(() => {
    if (corridorContext || initialVertical) return;
    try {
      const cached = window.localStorage.getItem(PERSONA_STORAGE_KEY) as StudioPersona | null;
      if (cached === 'developer' || cached === 'mandate_house' || cached === 'channel_partner') {
        setPersona(cached);
      }
    } catch {}
  }, [corridorContext, initialVertical]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function syncProfile() {
      const headers = await getOptionalAuthHeaders();
      const res = await fetch('/api/studio/profile', { headers });
      if (!res.ok || cancelled) return;
      const data = await res.json();
      const saved = data.profile?.persona as StudioPersona | undefined;
      if (saved && !corridorContext && !initialVertical) {
        setPersona(saved);
        try {
          window.localStorage.setItem(PERSONA_STORAGE_KEY, saved);
        } catch {}
      }
    }
    syncProfile().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, getOptionalAuthHeaders, corridorContext, initialVertical]);

  async function selectPersona(next: StudioPersona) {
    setPersona(next);
    setShowPersonaPicker(false);
    setView('workspace');
    captureEvent('studio_persona_selected', { persona: next });
    try {
      window.localStorage.setItem(PERSONA_STORAGE_KEY, next);
    } catch {}
    if (user) {
      const headers = await getOptionalAuthHeaders();
      fetch('/api/studio/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ persona: next }),
      }).catch(() => {});
    }
  }

  // Split user-created projects vs. read-only sample showcases
  const [projects, setProjects] = useState<StudioProjectItem[]>(projectsBundle);
  const myProjects = useMemo(
    () =>
      projects.filter((item) => {
        if (item.project.isDemo) return false;
        if (isAdmin) return true;
        if (!user) return true;
        return item.ownerId === user.uid;
      }),
    [projects, user, isAdmin],
  );
  const sampleProjects = useMemo(
    () => projects.filter((item) => item.project.isDemo),
    [projects],
  );

  // --- GUIDED 3-STEP PROJECT CREATION WIZARD ---
  const startingVertical: AssetType = initialVertical ?? 'plotted_estate';
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [assetType, setAssetType] = useState<AssetType>(startingVertical);
  const [projectName, setProjectName] = useState(
    corridorContext ? `${corridorContext.shortName} Phase 1` : '',
  );
  const [developerName, setDeveloperName] = useState('');
  const [city, setCity] = useState(corridorContext?.city || 'Bengaluru');
  const [reraNumber, setReraNumber] = useState('');
  const [possessionTimeline, setPossessionTimeline] = useState('Q4 2027');
  const [totalAreaLabel, setTotalAreaLabel] = useState('18 Acres • Phase 1');
  const [tagline, setTagline] = useState('');
  const [csvText, setCsvText] = useState(STARTER_CSV[startingVertical]);
  const [uploadedPlanDataUrl, setUploadedPlanDataUrl] = useState<string | null>(null);
  const [wizardPlanNote, setWizardPlanNote] = useState<string | null>(null);
  const [showBrochureHelper, setShowBrochureHelper] = useState(false);
  const [brochureText, setBrochureText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [wizardError, setWizardError] = useState<string | null>(null);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);

  const parsedWizardUnits = useMemo(
    () => parseCsvRows(csvText, assetType),
    [csvText, assetType],
  );

  async function handleAutoFillFromBrochure() {
    if (brochureText.trim().length < 20) {
      setWizardError('Paste at least a short paragraph of brochure copy to auto-fill.');
      return;
    }
    setExtracting(true);
    setWizardError(null);
    try {
      const res = await fetch('/api/studio/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brochureText, csvText, assetTypeHint: assetType }),
      });
      if (!res.ok) {
        setWizardError('Could not parse brochure text. You can fill the fields directly below.');
        return;
      }
      const data = await res.json();
      const d = data.draft || {};
      if (d.name) setProjectName(String(d.name));
      if (d.developerName) setDeveloperName(String(d.developerName));
      if (d.city) setCity(String(d.city));
      if (d.reraNumber) setReraNumber(String(d.reraNumber));
      if (d.possessionTimeline) setPossessionTimeline(String(d.possessionTimeline));
      if (d.totalAreaLabel) setTotalAreaLabel(String(d.totalAreaLabel));
      if (d.assetType) setAssetType(d.assetType as AssetType);
      setShowBrochureHelper(false);
    } finally {
      setExtracting(false);
    }
  }

  async function handleWizardPlanFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      setWizardPlanNote('Please upload a PNG, JPG, or WebP masterplan image.');
      return;
    }
    try {
      const compressed = await compressMasterplanImage(file);
      setUploadedPlanDataUrl(compressed);
      setWizardPlanNote(`Loaded ${file.name} — ready to trace clickable units after publish.`);
    } catch {
      setWizardPlanNote('Could not decode that image. Please try another PNG or JPG.');
    }
  }

  async function handlePublishNewProject() {
    if (projectName.trim().length < 2) {
      setWizardError('Enter a project name in Step 1 before publishing.');
      setWizardStep(1);
      return;
    }
    if (parsedWizardUnits.length === 0) {
      setWizardError('Add at least one unit row in Step 2 before publishing.');
      setWizardStep(2);
      return;
    }
    setPublishing(true);
    setWizardError(null);
    try {
      const authHeaders = await ensureAuthHeaders();
      if (!authHeaders) {
        setWizardError('Sign in with Google to publish your live project URL.');
        return;
      }

      const geo = CITY_GEO[city.trim().toLowerCase()] ?? CITY_GEO.bengaluru;
      const baseSlug = projectName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32);
      const uniqueSlug = `${baseSlug || 'project'}-${Math.floor(100 + Math.random() * 899)}`;
      const cleanRera = reraNumber.trim() || 'RERA-PENDING-UPLOAD';
      const cleanDev = developerName.trim() || 'Promoter Desk';

      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          name: projectName.trim(),
          slug: uniqueSlug,
          developerName: cleanDev,
          tagline:
            tagline.trim() ||
            `Live interactive masterplan & verified inventory for ${projectName.trim()} in ${city.trim()}.`,
          description:
            brochureText.trim().slice(0, 360) ||
            `${projectName.trim()} by ${cleanDev} in ${city.trim()}. Interactive site plan, live unit availability, and instant WhatsApp cost sheets.`,
          assetType,
          city: city.trim() || 'Bengaluru',
          microMarket: corridorContext ? corridorContext.shortName : `${city.trim()} Growth Corridor`,
          state: corridorContext?.state || geo.state,
          lat: geo.lat,
          lng: geo.lng,
          reraNumber: cleanRera,
          possessionTimeline: possessionTimeline.trim() || 'Q4 2027',
          totalAreaLabel: totalAreaLabel.trim() || 'Phase 1 Release',
          visibilityMode: 'status_gated_pricing',
          highlights: [
            { label: 'Total Extent', value: totalAreaLabel.trim() || 'Phase 1 Release' },
            { label: 'Possession', value: possessionTimeline.trim() || 'Q4 2027' },
            { label: 'RERA ID', value: cleanRera.slice(0, 18) },
            { label: 'Inventory Loaded', value: `${parsedWizardUnits.length} Units Mapped` },
          ],
          units: parsedWizardUnits,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setWizardError(data.error || 'Could not publish project. Please try again.');
        return;
      }

      // If user uploaded a custom masterplan in Step 2, attach it immediately
      if (uploadedPlanDataUrl && data.slug) {
        await fetch(`/api/projects/${data.slug}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          body: JSON.stringify({
            masterplanImageUrl: uploadedPlanDataUrl,
            masterplanMode: 'aerial_overlay',
          }),
        }).catch(() => {});
      }

      // Refresh local project list with the newly published project
      const bundleRes = await fetch(`/api/projects/${data.slug}`);
      if (bundleRes.ok) {
        const bundle = await bundleRes.json();
        const newItem: StudioProjectItem = {
          project: bundle.project,
          units: bundle.units,
          ownerId: user?.uid || '',
        };
        setProjects((prev) => [newItem, ...prev]);
        setMapperProjectId(bundle.project.id);
        setMappedUnits(bundle.units);
        setSelectedUnitId(bundle.units[0]?.id ?? '');
      }

      setPublishedSlug(data.slug);
      captureEvent('studio_project_published', {
        project_slug: data.slug,
        asset_type: assetType,
        unit_count: parsedWizardUnits.length,
        has_custom_masterplan: Boolean(uploadedPlanDataUrl),
        persona,
      });
      router.refresh();
    } finally {
      setPublishing(false);
    }
  }

  // --- SCOPED POLYGON MAPPER STATE ---
  const [mapperProjectId, setMapperProjectId] = useState<string>(
    projectsBundle[0]?.project.id ?? '',
  );
  const activeMapperBundle =
    projects.find((p) => p.project.id === mapperProjectId) ?? projects[0];
  const [mappedUnits, setMappedUnits] = useState<UnitDTO[]>(
    activeMapperBundle?.units ?? [],
  );
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    activeMapperBundle?.units[0]?.id ?? '',
  );
  const [draftPoints, setDraftPoints] = useState<PolygonPoint[]>([]);
  const [savingPoly, setSavingPoly] = useState(false);
  const [polySavedMsg, setPolySavedMsg] = useState<string | null>(null);
  const [masterplanOverrides, setMasterplanOverrides] = useState<Record<string, string>>({});
  const [uploadingPlan, setUploadingPlan] = useState(false);
  const [planUploadMsg, setPlanUploadMsg] = useState<string | null>(null);

  const selectedUnit = mappedUnits.find((u) => u.id === selectedUnitId) ?? mappedUnits[0];
  const activeMasterplanUrl = activeMapperBundle
    ? masterplanOverrides[activeMapperBundle.project.id] ??
      activeMapperBundle.project.masterplanImageUrl
    : '';

  function openMapperForProject(item: StudioProjectItem) {
    setMapperProjectId(item.project.id);
    setMappedUnits(item.units);
    setSelectedUnitId(item.units[0]?.id ?? '');
    setDraftPoints([]);
    setPolySavedMsg(null);
    setPlanUploadMsg(null);
    setView('mapper');
  }

  async function handleMapperPlanUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeMapperBundle) return;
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
      const res = await fetch(`/api/projects/${activeMapperBundle.project.slug}`, {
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
          [activeMapperBundle.project.id]: compressedDataUrl,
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
    setPolySavedMsg(null);
    try {
      const authHeaders = await ensureAuthHeaders();
      if (!authHeaders) {
        setPolySavedMsg('Sign in with Google as project owner or admin to save.');
        return;
      }
      const res = await fetch(`/api/units/${selectedUnit.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ polygonPoints: draftPoints }),
      });
      if (res.ok) {
        const updatedUnits = mappedUnits.map((u) =>
          u.id === selectedUnit.id ? { ...u, polygonPoints: draftPoints } : u,
        );
        setMappedUnits(updatedUnits);
        setProjects((prev) =>
          prev.map((p) =>
            p.project.id === activeMapperBundle?.project.id ? { ...p, units: updatedUnits } : p,
          ),
        );
        setDraftPoints([]);
        setPolySavedMsg(`Saved polygon for ${selectedUnit.code} — live on pitch.`);
      } else {
        const err = await res.json().catch(() => ({}));
        setPolySavedMsg(err.error || 'Owner or admin access required to edit this project.');
      }
    } finally {
      setSavingPoly(false);
    }
  }

  // --- CHANNEL PARTNER DESK STATE ---
  const [cps, setCps] = useState<ChannelPartnerDTO[]>(channelPartners);
  const [activeCpSlug, setActiveCpSlug] = useState<string>(channelPartners[0]?.slug || '');
  const [cpName, setCpName] = useState('');
  const [cpAgency, setCpAgency] = useState('');
  const [cpRera, setCpRera] = useState('');
  const [cpPhone, setCpPhone] = useState('');
  const [cpCity, setCpCity] = useState('Bengaluru');
  const [creatingCp, setCreatingCp] = useState(false);
  const [cpError, setCpError] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const activeCp = cps.find((c) => c.slug === activeCpSlug) ?? cps[0] ?? null;

  async function handleMintPartnerProfile(e: React.FormEvent) {
    e.preventDefault();
    setCreatingCp(true);
    setCpError(null);
    try {
      const headers = await ensureAuthHeaders();
      if (!headers) {
        setCpError('Sign in with Google to mint your verified partner link.');
        return;
      }
      const res = await fetch('/api/channel-partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          name: cpName,
          agencyName: cpAgency,
          reraAgentId: cpRera,
          phone: cpPhone,
          city: cpCity,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCpError(data.error || 'Could not register partner profile.');
        return;
      }
      setCps((prev) => [data.channelPartner, ...prev]);
      setActiveCpSlug(data.channelPartner.slug);
      setCpName('');
      setCpAgency('');
      setCpRera('');
      setCpPhone('');
    } finally {
      setCreatingCp(false);
    }
  }

  // --- ADMIN B2B INQUIRIES STATE ---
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
        setInquiriesError(data.error || 'Admin access required.');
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

  const personaMeta = PERSONA_OPTIONS.find((p) => p.id === persona);

  return (
    <div className="min-h-screen pb-20">
      {/* Studio Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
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
                LayoutPitch Studio
              </h1>
              <p className="text-xs text-[var(--ink-muted)]">
                {personaMeta ? `${personaMeta.title} Workspace` : 'Choose your workspace role'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {persona && (
              <button
                type="button"
                onClick={() => {
                  setView('workspace');
                  setShowPersonaPicker((prev) => !prev);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  showPersonaPicker
                    ? 'border-[#151412] bg-[#151412] text-white'
                    : 'border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Users className="h-3.5 w-3.5 text-[#15803D]" />
                <span>
                  {showPersonaPicker ? 'Close Role Picker' : `Switch Role (${personaMeta?.title})`}
                </span>
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setShowPersonaPicker(false);
                  setView('inquiries');
                  loadInquiries();
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  view === 'inquiries'
                    ? 'border-[#151412] bg-[#151412] text-white'
                    : 'border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Inbox className="h-3.5 w-3.5" /> B2B Inquiries
              </button>
            )}

            <AuthButton />
          </div>
        </div>
      </header>

      {corridorContext && (
        <div className="border-b border-emerald-200 bg-emerald-50/90">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-emerald-950 sm:px-6">
            <span>
              <strong>Corridor Context Loaded:</strong> {corridorContext.name} (
              {corridorContext.city}, {corridorContext.state}) —{' '}
              <strong>{ASSET_TYPE_META[assetType].label}</strong> template ready below.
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

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-6">
        <Breadcrumbs
          items={(() => {
            const crumbs: BreadcrumbItem[] = [{ label: 'Home', href: '/' }];
            if (view === 'inquiries' && isAdmin) {
              crumbs.push({
                label: 'Studio',
                onClick: () => {
                  setView('workspace');
                  setShowPersonaPicker(true);
                },
              });
              crumbs.push({ label: 'B2B Inquiries' });
              return crumbs;
            }
            if (!persona || showPersonaPicker) {
              crumbs.push({ label: 'Studio' });
              crumbs.push({ label: 'Choose Role' });
              return crumbs;
            }
            crumbs.push({
              label: 'Studio',
              onClick: () => {
                setView('workspace');
                setShowPersonaPicker(true);
              },
            });
            const roleLabel = personaMeta?.title || 'Workspace';
            if (view === 'workspace') {
              crumbs.push({ label: roleLabel });
            } else if (view === 'create') {
              crumbs.push({
                label: roleLabel,
                onClick: () => {
                  setView('workspace');
                  setPublishedSlug(null);
                },
              });
              crumbs.push({ label: 'Launch New Project' });
            } else if (view === 'mapper' && activeMapperBundle) {
              crumbs.push({
                label: roleLabel,
                onClick: () => setView('workspace'),
              });
              crumbs.push({ label: `${activeMapperBundle.project.name} — Masterplan` });
            }
            return crumbs;
          })()}
        />
        {/* ONBOARDING PERSONA PICKER (First visit or when switching role) */}
        {(!persona || showPersonaPicker) && view !== 'inquiries' ? (
          <section className="mx-auto max-w-5xl space-y-8 py-4">
            <div className="max-w-2xl space-y-3">
              <p className="tp-eyebrow text-[#15803D]">Tailored Workspace</p>
              <h2 className="font-serif text-4xl text-[var(--ink-primary)]">
                How are you using LayoutPitch?
              </h2>
              <p className="text-sm leading-[1.7] text-[var(--ink-secondary)]">
                Pick the role that matches your desk. Studio adapts its tools to your workflow—you
                can switch roles anytime from the top bar.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {PERSONA_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = persona === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectPersona(opt.id)}
                    className={`flex flex-col justify-between rounded-3xl border p-6 text-left transition ${
                      isSelected
                        ? 'border-[#151412] bg-white ring-2 ring-[#151412]/10'
                        : 'border-[var(--border-hairline)] bg-white hover:border-[#151412]/40'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF9F6] border border-[var(--border-hairline)] text-[#151412]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="rounded-full border border-[var(--border-hairline)] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                          {opt.badge}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-sans text-xl font-semibold tracking-[-0.01em] text-[var(--ink-primary)]">
                          {opt.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                          {opt.subtitle}
                        </p>
                      </div>

                      <ul className="space-y-2 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--ink-secondary)]">
                        {opt.bullets.map((b) => (
                          <li key={b} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                      Open {opt.title} Workspace <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : view === 'inquiries' && isAdmin ? (
          /* ADMIN-ONLY B2B INQUIRIES INBOX */
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-white p-6">
              <div>
                <p className="tp-eyebrow text-[#15803D]">
                  Admin Lead Inbox • Pricing &amp; Corridor Funnel
                </p>
                <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
                  Inbound B2B Pilot &amp; Demo Inquiries
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  Live developer, mandate house, IPC, and channel partner requests submitted via{' '}
                  <Link href="/pricing" className="font-semibold text-[var(--ink-primary)] underline">
                    /pricing
                  </Link>
                  .
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setView('workspace')}
                  className="rounded-full border border-[var(--border-hairline)] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  ← Back to Studio
                </button>
                <button
                  type="button"
                  onClick={loadInquiries}
                  disabled={loadingInquiries}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27] disabled:opacity-60"
                >
                  <Inbox className="h-3.5 w-3.5" />
                  {loadingInquiries ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
            </div>

            {inquiriesError ? (
              <div
                role="alert"
                className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950"
              >
                {inquiriesError}
              </div>
            ) : loadingInquiries && inquiries.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-10 text-center text-xs text-[var(--ink-muted)]">
                Loading inbound B2B inquiries...
              </div>
            ) : inquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] bg-white p-10 text-center">
                <Inbox className="mx-auto h-7 w-7 text-[var(--ink-muted)]" />
                <h3 className="mt-2 font-sans text-lg font-semibold text-[var(--ink-primary)]">
                  No inquiries yet
                </h3>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  Every demo or pilot inquiry submitted via /pricing appears here automatically.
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
                            <span className="rounded-full bg-[#FAF9F6] border border-[var(--border-hairline)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-primary)]">
                              {inq.track.replace('_', ' ')}
                            </span>
                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-900">
                              {inq.role.replace('_', ' ')}
                            </span>
                          </div>
                          <h3 className="font-sans text-lg font-semibold text-[var(--ink-primary)]">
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
                        <p className="mt-3 rounded-xl bg-[#FAF9F6] p-3.5 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                          {inq.notes}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : persona === 'channel_partner' ? (
          /* CHANNEL PARTNER / BROKER DESK (Zero CAD/Polygon clutter) */
          <section className="space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="tp-eyebrow text-[#15803D]">Channel Partner Desk</p>
                <h2 className="font-serif text-3xl text-[var(--ink-primary)] sm:text-4xl">
                  Mint Co-Branded Links &amp; Share Active Launches
                </h2>
                <p className="text-sm leading-[1.7] text-[var(--ink-secondary)]">
                  Select or register your RERA partner profile once. Every link below displays your
                  agency contact bar and locks your buyer attribution for 45 days.
                </p>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
              {/* Left: Partner Identity & Registration */}
              <div className="space-y-5 lg:col-span-4">
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink-muted)]">
                      Active Partner Identity
                    </p>
                    <select
                      aria-label="Select partner profile"
                      value={activeCp?.slug ?? ''}
                      onChange={(e) => setActiveCpSlug(e.target.value)}
                      className="tp-input mt-2 text-xs"
                    >
                      {cps.map((cp) => (
                        <option key={cp.id} value={cp.slug}>
                          {cp.name} — {cp.agencyName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeCp && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs space-y-1">
                      <p className="font-semibold text-emerald-950">{activeCp.agencyName}</p>
                      <p className="text-emerald-900">
                        {activeCp.name} • {activeCp.phone}
                      </p>
                      <p className="font-mono text-[11px] text-emerald-800">
                        RERA: {activeCp.reraAgentId}
                      </p>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleMintPartnerProfile}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-3.5"
                >
                  <div className="flex items-center gap-2">
                    <UserPlus className="h-4 w-4 text-[#15803D]" />
                    <h3 className="font-sans text-base font-semibold text-[var(--ink-primary)]">
                      Register Your Own Agency Link
                    </h3>
                  </div>
                  <input
                    required
                    placeholder="Your Full Name"
                    value={cpName}
                    onChange={(e) => setCpName(e.target.value)}
                    className="tp-input text-xs"
                  />
                  <input
                    required
                    placeholder="Agency / Brokerage Name"
                    value={cpAgency}
                    onChange={(e) => setCpAgency(e.target.value)}
                    className="tp-input text-xs"
                  />
                  <input
                    required
                    placeholder="RERA Agent ID (e.g. PRM/KA/RERA/...)"
                    value={cpRera}
                    onChange={(e) => setCpRera(e.target.value)}
                    className="tp-input text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="WhatsApp +91..."
                      value={cpPhone}
                      onChange={(e) => setCpPhone(e.target.value)}
                      className="tp-input text-xs"
                    />
                    <input
                      required
                      placeholder="City"
                      value={cpCity}
                      onChange={(e) => setCpCity(e.target.value)}
                      className="tp-input text-xs"
                    />
                  </div>
                  {cpError && (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      {cpError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={creatingCp}
                    className="w-full rounded-xl bg-[#151412] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2c2a27] disabled:opacity-60"
                  >
                    {creatingCp ? 'Minting Partner Link...' : 'Mint Verified Partner Profile'}
                  </button>
                </form>
              </div>

              {/* Right: Co-Branded Pitch Links for Every Active Launch */}
              <div className="space-y-4 lg:col-span-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  {projects.map(({ project, units }) => {
                    const availableCount = units.filter((u) => u.status === 'available').length;
                    const cpPath = activeCp
                      ? `/pitch/${project.slug}/p/${activeCp.slug}`
                      : `/pitch/${project.slug}`;
                    const fullUrl = `https://layoutpitch.com${cpPath}`;
                    const copyKey = `${project.slug}-${activeCp?.slug || 'direct'}`;

                    return (
                      <article
                        key={project.id}
                        className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                              <MapPin className="h-3.5 w-3.5 text-[#15803D]" />
                              {project.microMarket}, {project.city}
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-emerald-800">
                              {availableCount}/{units.length} Open
                            </span>
                          </div>
                          <h3 className="font-sans text-lg font-semibold text-[var(--ink-primary)]">
                            {project.name}
                          </h3>
                          <p className="truncate rounded-lg border border-[var(--border-hairline)] bg-[#FAF9F6] px-3 py-2 font-mono text-[11px] text-emerald-900">
                            {fullUrl}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await navigator.clipboard.writeText(fullUrl).catch(() => {});
                              setCopiedSlug(copyKey);
                              setTimeout(() => setCopiedSlug(null), 1800);
                            }}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                          >
                            {copiedSlug === copyKey ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-700" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" /> Copy Link
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const msg = `Explore ${project.name} (${project.microMarket}, ${project.city}) — Live Interactive Masterplan & Cost Sheet: ${fullUrl}`;
                              window.open(
                                `https://wa.me/?text=${encodeURIComponent(msg)}`,
                                '_blank',
                                'noopener,noreferrer',
                              );
                            }}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#15803d] px-3 py-2 text-xs font-semibold text-white hover:bg-[#166534]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                          </button>
                          <Link
                            href={cpPath}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#151412] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" /> Preview My Co-Branded Pitch
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        ) : view === 'create' ? (
          /* GUIDED 3-STEP PROJECT LAUNCH WIZARD (Developer & Mandate House) */
          <section className="mx-auto max-w-4xl space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setView('workspace');
                    setPublishedSlug(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to{' '}
                  {persona === 'mandate_house' ? 'Active Mandates' : 'My Projects'}
                </button>
                <h2 className="mt-2 font-serif text-3xl text-[var(--ink-primary)] sm:text-4xl">
                  Launch a New Interactive Pitch
                </h2>
              </div>

              {/* Step Progress Indicator */}
              <div className="flex items-center gap-2 text-xs font-semibold">
                {[
                  { n: 1 as const, label: '1. Basics' },
                  { n: 2 as const, label: '2. Plan & Units' },
                  { n: 3 as const, label: '3. Publish' },
                ].map((s) => (
                  <button
                    key={s.n}
                    type="button"
                    onClick={() => !publishedSlug && setWizardStep(s.n)}
                    className={`rounded-full px-3 py-1 transition ${
                      wizardStep === s.n
                        ? 'bg-[#151412] text-white'
                        : 'border border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {publishedSlug ? (
              <div className="rounded-3xl border border-emerald-200 bg-white p-8 space-y-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4" /> Project Published Live
                </span>
                <div>
                  <h3 className="font-sans text-2xl font-semibold text-[var(--ink-primary)]">
                    {projectName} is live on LayoutPitch
                  </h3>
                  <p className="mt-1.5 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                    Next, trace clickable plot/unit boundaries on your masterplan image, or open
                    your live shareable pitch URL right away.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const created = projects.find((p) => p.project.slug === publishedSlug);
                      if (created) openMapperForProject(created);
                      else setView('mapper');
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#151412] px-5 py-3 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                  >
                    <Pentagon className="h-4 w-4" /> Trace Unit Polygons on Masterplan
                  </button>
                  <Link
                    href={`/pitch/${publishedSlug}`}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[#FAF9F6] px-5 py-3 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Open Live Pitch URL <ExternalLink className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-[var(--border-hairline)] bg-white p-6 sm:p-8 space-y-6">
                {wizardStep === 1 && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-sans text-xl font-semibold text-[var(--ink-primary)]">
                          Step 1 — Project Details
                        </h3>
                        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                          Fill in your project basics directly—or optionally paste brochure text to
                          auto-fill.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowBrochureHelper((p) => !p)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {showBrochureHelper ? 'Hide Brochure Helper' : 'Auto-Fill from Brochure'}
                      </button>
                    </div>

                    {showBrochureHelper && (
                      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-4 space-y-3">
                        <label htmlFor="brochure-helper" className="block text-xs font-semibold">
                          Optional: Paste brochure copy to pre-fill fields below
                        </label>
                        <textarea
                          id="brochure-helper"
                          rows={4}
                          placeholder="Paste project name, developer, RERA ID, city, and highlights..."
                          value={brochureText}
                          onChange={(e) => setBrochureText(e.target.value)}
                          className="tp-input text-xs"
                        />
                        <button
                          type="button"
                          disabled={extracting}
                          onClick={handleAutoFillFromBrochure}
                          className="rounded-full bg-[#151412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27] disabled:opacity-60"
                        >
                          {extracting ? 'Parsing...' : 'Auto-Fill Project Fields'}
                        </button>
                      </div>
                    )}

                    {/* Asset Type Pills */}
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[var(--ink-primary)]">
                        Asset Vertical
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(['plotted_estate', 'commercial_sco', 'industrial_park'] as const).map(
                          (v) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => {
                                setAssetType(v);
                                setCsvText(STARTER_CSV[v]);
                              }}
                              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                                assetType === v
                                  ? 'border-[#151412] bg-[#151412] text-white'
                                  : 'border-[var(--border-hairline)] bg-[#FAF9F6] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                              }`}
                            >
                              {ASSET_TYPE_META[v].label}
                            </button>
                          ),
                        )}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="w-name" className="block text-xs font-semibold">
                          Project Name *
                        </label>
                        <input
                          id="w-name"
                          required
                          placeholder="e.g. Veridian Greens Phase 1"
                          value={projectName}
                          onChange={(e) => setProjectName(e.target.value)}
                          className="tp-input mt-1.5"
                        />
                      </div>
                      <div>
                        <label htmlFor="w-dev" className="block text-xs font-semibold">
                          Developer / Promoter Name
                        </label>
                        <input
                          id="w-dev"
                          placeholder="e.g. Veridian Landcraft"
                          value={developerName}
                          onChange={(e) => setDeveloperName(e.target.value)}
                          className="tp-input mt-1.5"
                        />
                      </div>
                      <div>
                        <label htmlFor="w-city" className="block text-xs font-semibold">
                          City / Corridor *
                        </label>
                        <input
                          id="w-city"
                          required
                          placeholder="e.g. Bengaluru"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="tp-input mt-1.5"
                        />
                      </div>
                      <div>
                        <label htmlFor="w-rera" className="block text-xs font-semibold">
                          RERA Registration ID (Optional)
                        </label>
                        <input
                          id="w-rera"
                          placeholder="e.g. PRM/KA/RERA/1250/..."
                          value={reraNumber}
                          onChange={(e) => setReraNumber(e.target.value)}
                          className="tp-input mt-1.5"
                        />
                      </div>
                      <div>
                        <label htmlFor="w-area" className="block text-xs font-semibold">
                          Total Extent
                        </label>
                        <input
                          id="w-area"
                          value={totalAreaLabel}
                          onChange={(e) => setTotalAreaLabel(e.target.value)}
                          className="tp-input mt-1.5"
                        />
                      </div>
                      <div>
                        <label htmlFor="w-poss" className="block text-xs font-semibold">
                          Possession Timeline
                        </label>
                        <input
                          id="w-poss"
                          value={possessionTimeline}
                          onChange={(e) => setPossessionTimeline(e.target.value)}
                          className="tp-input mt-1.5"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="w-tag" className="block text-xs font-semibold">
                        One-Line Pitch Summary (Optional)
                      </label>
                      <input
                        id="w-tag"
                        placeholder="e.g. 120 villa plots 12 minutes from Kempegowda International Airport"
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        className="tp-input mt-1.5"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (projectName.trim().length < 2) {
                            setWizardError('Please enter a project name to continue.');
                            return;
                          }
                          setWizardError(null);
                          setWizardStep(2);
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-[#151412] px-6 py-3 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                      >
                        Continue to Masterplan &amp; Units <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}

                {wizardStep === 2 && (
                  <>
                    <div>
                      <h3 className="font-sans text-xl font-semibold text-[var(--ink-primary)]">
                        Step 2 — Masterplan Image &amp; Unit Inventory
                      </h3>
                      <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                        Upload your sanctioned CAD layout or drone shot (optional) and list your
                        available units below.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[#FAF9F6] p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[var(--ink-primary)]">
                            Sanctioned Masterplan / CAD Image (PNG, JPG, WebP)
                          </p>
                          <p className="text-xs text-[var(--ink-muted)]">
                            You can also upload or swap this later inside the Polygon Mapper.
                          </p>
                        </div>
                        <label
                          htmlFor="wizard-plan-upload"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#151412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          {uploadedPlanDataUrl ? 'Replace Image' : 'Upload Plan'}
                        </label>
                        <input
                          id="wizard-plan-upload"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleWizardPlanFile}
                          className="sr-only"
                        />
                      </div>
                      {wizardPlanNote && (
                        <p className="text-xs font-medium text-emerald-800">{wizardPlanNote}</p>
                      )}
                      {uploadedPlanDataUrl && (
                        <img
                          src={uploadedPlanDataUrl}
                          alt="Uploaded masterplan preview"
                          className="max-h-56 w-full rounded-xl border border-[var(--border-hairline)] object-cover"
                        />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="wizard-csv" className="text-xs font-semibold">
                          Unit Inventory CSV (code, area, unit, price_inr, facing, status,
                          dimensions)
                        </label>
                        <span className="font-mono text-xs text-emerald-800">
                          {parsedWizardUnits.length} units parsed
                        </span>
                      </div>
                      <textarea
                        id="wizard-csv"
                        rows={6}
                        value={csvText}
                        onChange={(e) => setCsvText(e.target.value)}
                        className="tp-input font-mono text-xs leading-[1.7]"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setWizardStep(1)}
                        className="rounded-full border border-[var(--border-hairline)] bg-white px-5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (parsedWizardUnits.length === 0) {
                            setWizardError('Add at least one unit row in the CSV above.');
                            return;
                          }
                          setWizardError(null);
                          setWizardStep(3);
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-[#151412] px-6 py-3 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                      >
                        Review &amp; Publish <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}

                {wizardStep === 3 && (
                  <>
                    <div>
                      <h3 className="font-sans text-xl font-semibold text-[var(--ink-primary)]">
                        Step 3 — Review &amp; Publish Live Pitch
                      </h3>
                      <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                        Publishing creates a dedicated shareable URL for WhatsApp, Channel Partners,
                        and buyer cost sheets.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3 text-xs">
                      <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-4">
                        <p className="text-[var(--ink-muted)]">Project</p>
                        <p className="mt-1 font-semibold text-[var(--ink-primary)]">{projectName}</p>
                        <p className="text-[var(--ink-secondary)]">
                          {developerName || 'Promoter Desk'} • {city}
                        </p>
                      </div>
                      <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-4">
                        <p className="text-[var(--ink-muted)]">Asset Vertical</p>
                        <p className="mt-1 font-semibold text-[var(--ink-primary)]">
                          {ASSET_TYPE_META[assetType].label}
                        </p>
                        <p className="text-[var(--ink-secondary)]">{totalAreaLabel}</p>
                      </div>
                      <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-4">
                        <p className="text-[var(--ink-muted)]">Inventory &amp; Plan</p>
                        <p className="mt-1 font-semibold text-[var(--ink-primary)]">
                          {parsedWizardUnits.length} Units Ready
                        </p>
                        <p className="text-[var(--ink-secondary)]">
                          {uploadedPlanDataUrl ? 'Custom masterplan attached' : 'Default architectural grid'}
                        </p>
                      </div>
                    </div>

                    <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                      {parsedWizardUnits.map((u) => (
                        <div
                          key={u.code}
                          className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] px-3.5 py-2 text-xs"
                        >
                          <span className="font-mono font-bold">{u.code}</span>
                          <span>
                            {u.areaValue.toLocaleString('en-IN')} {u.areaUnit} • {u.facing}
                          </span>
                          <span className="font-mono font-semibold text-emerald-800">
                            {formatInrCompact(u.priceInr)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setWizardStep(2)}
                        className="rounded-full border border-[var(--border-hairline)] bg-white px-5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        disabled={publishing}
                        onClick={handlePublishNewProject}
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                      >
                        <Rocket className="h-4 w-4" />
                        {publishing ? 'Publishing Live Pitch...' : 'Publish Live Interactive Pitch'}
                      </button>
                    </div>
                  </>
                )}

                {wizardError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
                  >
                    {wizardError}
                  </p>
                )}
              </div>
            )}
          </section>
        ) : view === 'mapper' && activeMapperBundle ? (
          /* SCOPED POLYGON MAPPER FOR ONE CHOSEN PROJECT */
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <button
                  type="button"
                  onClick={() => setView('workspace')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to{' '}
                  {persona === 'mandate_house' ? 'Active Mandates' : 'My Projects'}
                </button>
                <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
                  {activeMapperBundle.project.name} — Masterplan &amp; Polygons
                </h2>
              </div>
              <Link
                href={`/pitch/${activeMapperBundle.project.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27]"
              >
                Open Live Pitch <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>

            {activeMapperBundle.project.isDemo && !isAdmin && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-3.5 text-xs text-amber-950">
                <strong>Sample Template Preview:</strong> You are inspecting a read-only reference
                template. Create your own project to upload your sanctioned plan and save live
                polygons.
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-4">
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-4">
                  {/* Upload Sanctioned Masterplan / CAD Image */}
                  <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[#FAF9F6] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--ink-primary)]">
                        Masterplan / CAD Image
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
                        onChange={handleMapperPlanUpload}
                        className="sr-only"
                      />
                    </div>
                    <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
                      Upload a sanctioned CAD layout or drone shot (PNG/JPG/WebP) to replace the
                      base canvas.
                    </p>
                    {planUploadMsg && (
                      <p className="text-[11px] font-medium text-emerald-800">{planUploadMsg}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="studio-unit" className="block text-xs font-semibold mb-1.5">
                      Select Unit to Trace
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

                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3.5 text-xs">
                    <p className="font-semibold text-[var(--ink-primary)]">
                      Vertices Placed: <span className="font-mono">{draftPoints.length}</span>
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                      Click 3 or more corners on the canvas to outline {selectedUnit?.code}’s
                      clickable boundary.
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
                      {savingPoly ? 'Saving...' : `Save ${selectedUnit?.code}`}
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#141413] shadow-sm">
                  <img
                    src={activeMasterplanUrl}
                    alt={`${activeMapperBundle.project.name} polygon canvas`}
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
          </section>
        ) : (
          /* DEVELOPER / MANDATE HOUSE MAIN WORKSPACE (Clean separation of Own Projects vs. Demo Templates) */
          <div className="space-y-14">
            {/* My Projects / Active Mandates */}
            <section className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="tp-eyebrow text-[#15803D]">
                    {persona === 'mandate_house'
                      ? 'Mandate Portfolio & Launch Desk'
                      : 'Promoter Workspace'}
                  </p>
                  <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)] sm:text-4xl">
                    {persona === 'mandate_house' ? 'Active Mandates & Campaigns' : 'My Projects'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPublishedSlug(null);
                    setWizardStep(1);
                    setWizardError(null);
                    setView('create');
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#151412] px-5 py-3 text-xs font-semibold text-white hover:bg-[#2c2a27] transition"
                >
                  <Plus className="h-4 w-4" />
                  {persona === 'mandate_house' ? 'Add Mandate Project' : 'Launch New Project'}
                </button>
              </div>

              {myProjects.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[var(--border-hairline)] bg-white p-10 text-center space-y-4">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF9F6] border border-[var(--border-hairline)] text-[#151412]">
                    <Layers className="h-6 w-6" />
                  </span>
                  <div className="mx-auto max-w-md space-y-1.5">
                    <h3 className="font-sans text-xl font-semibold text-[var(--ink-primary)]">
                      Ready to publish your first project
                    </h3>
                    <p className="text-sm leading-[1.7] text-[var(--ink-secondary)]">
                      Start with just your project name, unit inventory, and an optional sanctioned
                      masterplan image. You’ll get a live shareable pitch URL and polygon editor in
                      three short steps.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPublishedSlug(null);
                      setWizardStep(1);
                      setView('create');
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#151412] px-6 py-3 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                  >
                    <Plus className="h-4 w-4" /> Start 3-Step Project Setup
                  </button>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {myProjects.map((item) => {
                    const { project, units } = item;
                    const available = units.filter((u) => u.status === 'available').length;
                    return (
                      <article
                        key={project.id}
                        className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-white p-6 space-y-5"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="rounded-full bg-[#FAF9F6] border border-[var(--border-hairline)] px-2.5 py-0.5 font-medium text-[var(--ink-secondary)]">
                              {ASSET_TYPE_META[project.assetType].shortLabel}
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-emerald-800">
                              {available}/{units.length} Open
                            </span>
                          </div>
                          <h3 className="font-sans text-lg font-semibold text-[var(--ink-primary)]">
                            {project.name}
                          </h3>
                          <p className="text-xs text-[var(--ink-secondary)]">
                            {project.microMarket}, {project.city} • {project.possessionTimeline}
                          </p>
                        </div>

                        <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
                          <button
                            type="button"
                            onClick={() => openMapperForProject(item)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#151412] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                          >
                            <Pentagon className="h-3.5 w-3.5" /> Edit Masterplan &amp; Polygons
                          </button>
                          <div className="grid grid-cols-2 gap-2">
                            <Link
                              href={`/pitch/${project.slug}`}
                              className="flex items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                            >
                              Live Pitch <ExternalLink className="h-3 w-3" />
                            </Link>
                            <Link
                              href={`/dashboard/${project.slug}`}
                              className="flex items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                            >
                              <BarChart3 className="h-3.5 w-3.5" /> Heatmap
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Reference Demo Templates (Clearly separated from User's Own Projects) */}
            <section className="space-y-5 border-t border-[var(--border-hairline)] pt-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="tp-eyebrow text-[var(--ink-muted)]">
                    Illustrative Reference Templates
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-[var(--ink-primary)]">
                    Inspect Sample Projects Across All 3 Verticals
                  </h2>
                </div>
                <p className="max-w-md text-xs text-[var(--ink-secondary)]">
                  Explore how plotted layouts, commercial SCO plazas, and industrial parks map units
                  and track buyer demand before publishing your own.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {sampleProjects.map((item) => {
                  const { project, units } = item;
                  return (
                    <article
                      key={project.id}
                      className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-5 space-y-4"
                    >
                      <div>
                        <span className="inline-block rounded-full bg-white border border-[var(--border-hairline)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                          Sample • {ASSET_TYPE_META[project.assetType].shortLabel}
                        </span>
                        <h3 className="mt-2 font-sans text-base font-semibold text-[var(--ink-primary)]">
                          {project.name}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                          {project.city} • {units.length} sample units
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/pitch/${project.slug}`}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                        >
                          View Pitch <ExternalLink className="h-3 w-3" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openMapperForProject(item)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                        >
                          <Pentagon className="h-3 w-3" /> Inspect Map
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
