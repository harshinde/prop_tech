import { getFirestoreDb } from './index';
import {
  computeDemandScore,
  type ProjectDTO,
  type UnitDTO,
  type ChannelPartnerDTO,
  type LeadLockDTO,
} from '@/lib/types';

type RawDoc = Record<string, unknown>;

function mapProject(data: RawDoc): ProjectDTO {
  return {
    id: String(data.id),
    slug: String(data.slug),
    ownerId: data.ownerId ? String(data.ownerId) : undefined,
    isDemo: Boolean(data.isDemo ?? false),
    lifecycleStage: (data.lifecycleStage as ProjectDTO['lifecycleStage']) || 'mid_stage',
    mediaProvenance: String(
      data.mediaProvenance ||
        (data.isDemo ? 'Illustrative Sample Visual' : 'Promoter-Supplied Assets'),
    ),
    masterplanMode: (data.masterplanMode as ProjectDTO['masterplanMode']) || 'aerial_concept',
    corridorSlug: data.corridorSlug ? String(data.corridorSlug) : undefined,
    industrialSpecs: data.industrialSpecs
      ? (data.industrialSpecs as ProjectDTO['industrialSpecs'])
      : undefined,
    name: String(data.name),
    developerName: String(data.developerName),
    tagline: String(data.tagline),
    description: String(data.description),
    assetType: data.assetType as ProjectDTO['assetType'],
    theme: data.theme as ProjectDTO['theme'],
    city: String(data.city),
    microMarket: String(data.microMarket),
    state: String(data.state),
    lat: Number(data.lat),
    lng: Number(data.lng),
    reraNumber: String(data.reraNumber),
    reraPortalUrl: String(data.reraPortalUrl),
    reraVerified: Boolean(data.reraVerified),
    possessionTimeline: String(data.possessionTimeline),
    totalAreaLabel: String(data.totalAreaLabel),
    visibilityMode: data.visibilityMode as ProjectDTO['visibilityMode'],
    beforeImageUrl: String(data.beforeImageUrl),
    afterImageUrl: String(data.afterImageUrl),
    masterplanImageUrl: String(data.masterplanImageUrl),
    highlights: (data.highlights as ProjectDTO['highlights']) || [],
    landmarks: (data.landmarks as ProjectDTO['landmarks']) || [],
    progressTimeline: (data.progressTimeline as ProjectDTO['progressTimeline']) || [],
    updatedAt: String(data.updatedAt || new Date().toISOString()),
  };
}

function mapUnit(data: RawDoc): UnitDTO {
  const viewsCount = Number(data.viewsCount || 0);
  const inquiriesCount = Number(data.inquiriesCount || 0);
  const costSheetCount = Number(data.costSheetCount || 0);
  const eoiCount = Number(data.eoiCount || 0);
  return {
    id: String(data.id),
    projectId: String(data.projectId),
    code: String(data.code),
    label: String(data.label),
    phase: String(data.phase),
    category: String(data.category),
    status: data.status as UnitDTO['status'],
    areaValue: Number(data.areaValue),
    areaUnit: String(data.areaUnit),
    dimensions: String(data.dimensions),
    priceInr: Number(data.priceInr),
    rateLabel: String(data.rateLabel),
    facing: String(data.facing),
    roadWidth: String(data.roadWidth),
    attributes: (data.attributes as UnitDTO['attributes']) || {},
    polygonPoints: (data.polygonPoints as UnitDTO['polygonPoints']) || [],
    viewsCount,
    inquiriesCount,
    costSheetCount,
    eoiCount,
    demandScore: computeDemandScore({
      viewsCount,
      inquiriesCount,
      costSheetCount,
      eoiCount,
    }),
    updatedAt: String(data.updatedAt || new Date().toISOString()),
  };
}

export async function getAllProjectsWithSummary() {
  const db = await getFirestoreDb();
  const [projSnap, unitSnap, leadSnap] = await Promise.all([
    db.collection('projects').get(),
    db.collection('units').get(),
    db.collection('leadLocks').get(),
  ]);

  const projects = projSnap.docs.map((d) => mapProject(d.data()));
  const units = unitSnap.docs.map((d) => mapUnit(d.data()));
  const leads = leadSnap.docs.map((d) => d.data());

  return projects.map((p) => {
    const pUnits = units.filter((u) => u.projectId === p.id);
    const pLeads = leads.filter((l) => l.projectId === p.id);
    const availableCount = pUnits.filter((u) => u.status === 'available').length;
    const totalViews = pUnits.reduce((sum, u) => sum + u.viewsCount, 0);
    const totalEois = pUnits.reduce((sum, u) => sum + u.eoiCount, 0);
    const minPrice = pUnits.length ? Math.min(...pUnits.map((u) => u.priceInr)) : 0;

    return {
      ...p,
      stats: {
        totalUnits: pUnits.length,
        availableUnits: availableCount,
        totalViews,
        totalLeads: pLeads.length,
        totalEois,
        startingPriceInr: minPrice,
      },
    };
  });
}

export async function getProjectBundleBySlug(
  slug: string,
  options?: { includeLeadsPii?: boolean },
) {
  const db = await getFirestoreDb();
  const projSnap = await db.collection('projects').where('slug', '==', slug).limit(1).get();
  if (projSnap.empty) return null;

  const rawProj = projSnap.docs[0].data();
  const project = mapProject(rawProj);

  const [unitSnap, cpSnap, leadSnap, evtSnap] = await Promise.all([
    db.collection('units').where('projectId', '==', project.id).get(),
    db.collection('channelPartners').get(),
    db.collection('leadLocks').where('projectId', '==', project.id).get(),
    db.collection('telemetryEvents').where('projectId', '==', project.id).get(),
  ]);

  const units = unitSnap.docs.map((d) => mapUnit(d.data()));
  const channelPartners = cpSnap.docs.map((d) => d.data() as ChannelPartnerDTO);

  const unitById: Record<string, UnitDTO> = {};
  for (const u of units) unitById[u.id] = u;

  const cpById: Record<string, ChannelPartnerDTO> = {};
  for (const c of channelPartners) cpById[c.id] = c;

  const includePii = options?.includeLeadsPii ?? false;
  const leadLocks: LeadLockDTO[] = includePii
    ? leadSnap.docs
        .map((d) => d.data())
        .sort((a, b) => String(b.lockedAt || '').localeCompare(String(a.lockedAt || '')))
        .map((l) => ({
          id: String(l.id),
          projectId: String(l.projectId),
          unitId: l.unitId ? String(l.unitId) : null,
          unitCode: l.unitId ? unitById[String(l.unitId)]?.code ?? null : null,
          cpId: l.cpId ? String(l.cpId) : null,
          cpName: l.cpId ? cpById[String(l.cpId)]?.name ?? null : null,
          cpAgency: l.cpId ? cpById[String(l.cpId)]?.agencyName ?? null : null,
          buyerName: String(l.buyerName),
          buyerPhone: String(l.buyerPhone),
          buyerEmail: String(l.buyerEmail),
          buyerType: l.buyerType as LeadLockDTO['buyerType'],
          intentType: l.intentType as LeadLockDTO['intentType'],
          channelSource: l.channelSource as LeadLockDTO['channelSource'],
          lockHash: String(l.lockHash),
          gatePassCode: String(l.gatePassCode),
          eoiStatus: l.eoiStatus as LeadLockDTO['eoiStatus'],
          whatsappAlertSent: Boolean(l.whatsappAlertSent),
          notes: String(l.notes || ''),
          lockedAt: String(l.lockedAt),
          expiresAt: String(l.expiresAt),
        }))
    : [];

  const channelBreakdown: Record<string, number> = {
    whatsapp_cp: 0,
    meta_ads: 0,
    portal: 0,
    qr_hoarding: 0,
    direct: 0,
  };
  for (const doc of evtSnap.docs) {
    const ch = String(doc.data().channel || 'direct');
    channelBreakdown[ch] = (channelBreakdown[ch] || 0) + 1;
  }

  return {
    project,
    ownerId: String(rawProj.ownerId || 'system_seeded'),
    units,
    channelPartners,
    leadLocks,
    leadCount: leadSnap.size,
    channelBreakdown,
  };
}

export async function getChannelPartnerBySlug(slug: string): Promise<ChannelPartnerDTO | null> {
  const db = await getFirestoreDb();
  const snap = await db.collection('channelPartners').where('slug', '==', slug).limit(1).get();
  if (snap.empty) return null;
  return snap.docs[0].data() as ChannelPartnerDTO;
}

export async function getAllChannelPartners(): Promise<ChannelPartnerDTO[]> {
  const db = await getFirestoreDb();
  const snap = await db.collection('channelPartners').get();
  return snap.docs.map((d) => d.data() as ChannelPartnerDTO);
}
