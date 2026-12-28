export type AssetType = 'plotted_estate' | 'commercial_sco' | 'industrial_park';
export type ProjectTheme = 'editorial_luxury' | 'executive_slate' | 'institutional_precision';
export type VisibilityMode = 'full_transparent' | 'status_gated_pricing' | 'curated_scarcity';
export type UnitStatus = 'available' | 'on_hold' | 'sold' | 'upcoming';
export type BuyerType = 'domestic' | 'nri' | 'institutional';
export type IntentType = 'cost_sheet' | 'site_visit' | 'digital_eoi';
export type ChannelSource = 'whatsapp_cp' | 'meta_ads' | 'portal' | 'qr_hoarding' | 'direct';
export type EoiStatus = 'sent' | 'opened' | 'signed' | 'submitted';

export interface ProjectHighlight {
  label: string;
  value: string;
}

export interface ProjectLandmark {
  id: string;
  name: string;
  category: 'airport' | 'metro' | 'highway' | 'business_hub' | 'social';
  driveTime: string;
  distanceKm: number;
  lat: number;
  lng: number;
}

export interface ProgressMilestone {
  phase: string;
  date: string;
  status: 'completed' | 'in_progress' | 'upcoming';
  detail: string;
}

export type PolygonPoint = [number, number];

export interface UnitAttributes {
  // Polymorphic specs across plotted, SCO, and industrial
  vastuScore?: string;
  cornerPlot?: boolean;
  parkFacing?: boolean;
  plcTag?: string;
  floorsAllowed?: string;
  far?: string;
  estRentalYield?: string;
  frontageFt?: string;
  clearHeightM?: string;
  floorLoad?: string;
  dockLevellers?: string;
  solarReady?: string;
  fm2Flooring?: boolean;
  powerLoadKva?: string;
}

export type LifecycleStage = 'early_stage' | 'mid_stage' | 'late_stage';
export type MasterplanMode = 'architectural_cad' | 'aerial_concept' | 'completed_aerial';

export interface IndustrialSpecItem {
  label: string;
  value: string;
  detail: string;
}

export interface IndustrialComplianceItem {
  title: string;
  status: 'ready' | 'pre_certified' | 'available';
  authority: string;
  detail: string;
}

export interface IndustrialCorridorSpecs {
  corridorName: string;
  iilbClusterTag: string;
  plugAndPlayGrade: string;
  sanctionedPowerMva: string;
  waterCapacityKld: string;
  apronWidthM: string;
  fireSystemSpec: string;
  esgCertification: string;
  baseRentPerSqftInr: number;
  camPerSqftInr: number;
  freightAccessSummary: string;
  utilities: IndustrialSpecItem[];
  civilSpecs: IndustrialSpecItem[];
  compliances: IndustrialComplianceItem[];
}

export interface ProjectDTO {
  id: string;
  slug: string;
  ownerId?: string;
  isDemo: boolean;
  lifecycleStage: LifecycleStage;
  mediaProvenance: string;
  masterplanMode: MasterplanMode;
  corridorSlug?: string;
  industrialSpecs?: IndustrialCorridorSpecs;
  name: string;
  developerName: string;
  tagline: string;
  description: string;
  assetType: AssetType;
  theme: ProjectTheme;
  city: string;
  microMarket: string;
  state: string;
  lat: number;
  lng: number;
  reraNumber: string;
  reraPortalUrl: string;
  reraVerified: boolean;
  possessionTimeline: string;
  totalAreaLabel: string;
  visibilityMode: VisibilityMode;
  beforeImageUrl: string;
  afterImageUrl: string;
  masterplanImageUrl: string;
  highlights: ProjectHighlight[];
  landmarks: ProjectLandmark[];
  progressTimeline: ProgressMilestone[];
  updatedAt: string;
}

export const LIFECYCLE_STAGE_META: Record<
  LifecycleStage,
  { label: string; shortLabel: string; description: string; badgeClass: string }
> = {
  early_stage: {
    label: 'Early-Stage • Pre-Construction',
    shortLabel: 'Early Stage (CAD Plan)',
    description: 'Raw land parcel + architect CAD site plan & illustrative vision concept',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  mid_stage: {
    label: 'Mid-Stage • Active Launch',
    shortLabel: 'Mid Stage (Under Construction)',
    description: 'Active groundwork & civil progress with architect elevation vision',
    badgeClass: 'bg-teal-50 text-teal-900 border-teal-200',
  },
  late_stage: {
    label: 'Late-Stage • Ready-to-Occupy',
    shortLabel: 'Late Stage (Ready Block)',
    description: 'Completed Phase 1 structure ready for leasing alongside Phase 2 expansion',
    badgeClass: 'bg-blue-50 text-blue-900 border-blue-200',
  },
};

export interface UnitDTO {
  id: string;
  projectId: string;
  code: string;
  label: string;
  phase: string;
  category: string;
  status: UnitStatus;
  areaValue: number;
  areaUnit: string;
  dimensions: string;
  priceInr: number;
  rateLabel: string;
  facing: string;
  roadWidth: string;
  attributes: UnitAttributes;
  polygonPoints: PolygonPoint[];
  viewsCount: number;
  inquiriesCount: number;
  costSheetCount: number;
  eoiCount: number;
  demandScore: number;
  updatedAt: string;
}

export interface ChannelPartnerDTO {
  id: string;
  slug: string;
  name: string;
  agencyName: string;
  reraAgentId: string;
  phone: string;
  whatsappNumber: string;
  city: string;
  initials: string;
  verified: boolean;
}

export interface LeadLockDTO {
  id: string;
  projectId: string;
  unitId: string | null;
  unitCode?: string | null;
  cpId: string | null;
  cpName?: string | null;
  cpAgency?: string | null;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  buyerType: BuyerType;
  intentType: IntentType;
  channelSource: ChannelSource;
  lockHash: string;
  gatePassCode: string;
  eoiStatus: EoiStatus;
  whatsappAlertSent: boolean;
  notes: string;
  lockedAt: string;
  expiresAt: string;
}

export const ASSET_TYPE_META: Record<
  AssetType,
  {
    label: string;
    shortLabel: string;
    unitNoun: string;
    unitPlural: string;
    calculatorMode: 'emi' | 'sco_yield' | 'lease_yield';
    accentHex: string;
  }
> = {
  plotted_estate: {
    label: 'Plotted Villa Development',
    shortLabel: 'Plotted Estate',
    unitNoun: 'Plot',
    unitPlural: 'Plots',
    calculatorMode: 'emi',
    accentHex: '#b45309',
  },
  commercial_sco: {
    label: 'Commercial SCO & Strata',
    shortLabel: 'Commercial SCO',
    unitNoun: 'SCO Unit',
    unitPlural: 'SCO Units',
    calculatorMode: 'sco_yield',
    accentHex: '#0f766e',
  },
  industrial_park: {
    label: 'Grade-A Warehousing & Industrial',
    shortLabel: 'Industrial Park',
    unitNoun: 'Bay / Lot',
    unitPlural: 'Bays & Lots',
    calculatorMode: 'lease_yield',
    accentHex: '#1d4ed8',
  },
};

export function formatInrCompact(amount: number): string {
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${cr.toFixed(cr >= 10 ? 1 : 2)} Cr`;
  }
  if (amount >= 100000) {
    const lakh = amount / 100000;
    return `₹${lakh.toFixed(1)} L`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function computeDemandScore(unit: {
  viewsCount: number;
  inquiriesCount: number;
  costSheetCount: number;
  eoiCount: number;
}): number {
  return (
    unit.viewsCount +
    unit.costSheetCount * 6 +
    unit.inquiriesCount * 10 +
    unit.eoiCount * 22
  );
}
