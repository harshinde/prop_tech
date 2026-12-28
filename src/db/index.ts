import { getAdminFirestore } from '@/lib/firebase-admin';
import {
  SEED_PROJECTS,
  SEED_UNITS,
  SEED_CPS,
  SEED_LEAD_LOCKS,
  createLockHash,
  createGatePassCode,
} from './seed-data';

let seedPromise: Promise<void> | null = null;
let seeded = false;

export async function ensureSeeded(): Promise<void> {
  if (seeded) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const db = getAdminFirestore();
    const existing = await db.collection('projects').limit(1).get();
    if (!existing.empty) {
      // Idempotently sync demo showcase metadata (lifecycleStage, provenance, sample RERA)
      const syncBatch = db.batch();
      for (const p of SEED_PROJECTS) {
        const updateDoc: Record<string, unknown> = {
          isDemo: p.isDemo,
          lifecycleStage: p.lifecycleStage,
          mediaProvenance: p.mediaProvenance,
          masterplanMode: p.masterplanMode,
          developerName: p.developerName,
          tagline: p.tagline,
          description: p.description,
          reraNumber: p.reraNumber,
          possessionTimeline: p.possessionTimeline,
          totalAreaLabel: p.totalAreaLabel,
          highlights: p.highlights,
          progressTimeline: p.progressTimeline,
        };
        if (p.corridorSlug) updateDoc.corridorSlug = p.corridorSlug;
        if (p.industrialSpecs) updateDoc.industrialSpecs = p.industrialSpecs;
        syncBatch.set(db.collection('projects').doc(p.id), updateDoc, { merge: true });
      }
      await syncBatch.commit();
      seeded = true;
      return;
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const batch = db.batch();

    for (const p of SEED_PROJECTS) {
      const ref = db.collection('projects').doc(p.id);
      batch.set(ref, {
        ...p,
        ownerId: 'system_seeded',
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    }

    for (const u of SEED_UNITS) {
      const ref = db.collection('units').doc(u.id);
      batch.set(ref, {
        ...u,
        updatedAt: nowIso,
      });
    }

    for (const cp of SEED_CPS) {
      const ref = db.collection('channelPartners').doc(cp.id);
      batch.set(ref, {
        ...cp,
        verified: true,
        createdAt: nowIso,
      });
    }

    const projectCityMap: Record<string, string> = {};
    for (const p of SEED_PROJECTS) {
      projectCityMap[p.id] = p.city;
    }

    SEED_LEAD_LOCKS.forEach((lead, idx) => {
      const lockedDate = new Date(now.getTime() - lead.daysAgo * 86400000);
      const expiresDate = new Date(lockedDate.getTime() + 45 * 86400000);
      const lockedAt = lockedDate.toISOString();
      const lockHash = createLockHash(lead.projectId, lead.buyerPhone, lead.cpId, lockedAt);
      const gatePassCode = createGatePassCode(projectCityMap[lead.projectId] || 'IND', idx + 1);

      const ref = db.collection('leadLocks').doc(lead.id);
      batch.set(ref, {
        id: lead.id,
        projectId: lead.projectId,
        unitId: lead.unitId,
        cpId: lead.cpId,
        buyerName: lead.buyerName,
        buyerPhone: lead.buyerPhone,
        buyerEmail: lead.buyerEmail,
        buyerType: lead.buyerType,
        intentType: lead.intentType,
        channelSource: lead.channelSource,
        lockHash,
        gatePassCode,
        eoiStatus: lead.eoiStatus,
        whatsappAlertSent: true,
        notes: lead.notes,
        lockedAt,
        expiresAt: expiresDate.toISOString(),
      });
    });

    await batch.commit();

    // Seed baseline channel telemetry in a second batch
    const channels = [
      'whatsapp_cp',
      'whatsapp_cp',
      'whatsapp_cp',
      'meta_ads',
      'meta_ads',
      'portal',
      'qr_hoarding',
      'direct',
    ];
    const evtBatch = db.batch();
    let evtIdx = 1;
    for (const p of SEED_PROJECTS) {
      const projectUnits = SEED_UNITS.filter((u) => u.projectId === p.id);
      for (let i = 0; i < 32; i++) {
        const unit = projectUnits[i % projectUnits.length];
        const channel = channels[i % channels.length];
        const evtTime = new Date(now.getTime() - (i % 14) * 86400000 - i * 3600000).toISOString();
        const ref = db.collection('telemetryEvents').doc(`evt_seed_${evtIdx++}`);
        evtBatch.set(ref, {
          id: ref.id,
          projectId: p.id,
          unitId: unit?.id ?? null,
          cpId: channel === 'whatsapp_cp' ? SEED_CPS[i % SEED_CPS.length].id : null,
          eventType: i % 5 === 0 ? 'cost_sheet_unlock' : i % 3 === 0 ? 'unit_click' : 'pitch_open',
          channel,
          createdAt: evtTime,
        });
      }
    }
    await evtBatch.commit();
    seeded = true;
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });

  return seedPromise;
}

export async function getFirestoreDb() {
  await ensureSeeded();
  return getAdminFirestore();
}
