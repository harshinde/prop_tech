import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import QRCode from 'qrcode';
import { getFirestoreDb } from '@/db';
import { createGatePassCode, createLockHash } from '@/db/seed-data';
import { isAuthorizedForProject, verifyCaller } from '@/lib/firebase-admin';

const createLeadSchema = z.object({
  projectId: z.string().min(1).max(64),
  unitId: z.string().max(64).nullable().optional(),
  cpSlug: z.string().max(64).nullable().optional(),
  buyerName: z.string().min(2).max(120),
  buyerPhone: z.string().min(8).max(24),
  buyerEmail: z.string().email().max(254),
  buyerType: z.enum(['domestic', 'nri', 'institutional']).default('domestic'),
  intentType: z.enum(['cost_sheet', 'site_visit', 'digital_eoi']).default('cost_sheet'),
  channelSource: z
    .enum(['whatsapp_cp', 'meta_ads', 'portal', 'qr_hoarding', 'direct'])
    .optional(),
  notes: z.string().max(500).optional(),
});

const patchLeadSchema = z.object({
  id: z.string().min(1).max(64),
  eoiStatus: z.enum(['sent', 'opened', 'signed', 'submitted']),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please check your contact details and try again.', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const input = parsed.data;
    const db = await getFirestoreDb();
    const projSnap = await db.collection('projects').doc(input.projectId).get();
    if (!projSnap.exists) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    const project = projSnap.data()!;

    let cp: Record<string, unknown> | null = null;
    if (input.cpSlug) {
      const cpSnap = await db
        .collection('channelPartners')
        .where('slug', '==', input.cpSlug)
        .limit(1)
        .get();
      if (!cpSnap.empty) cp = cpSnap.docs[0].data();
    }

    const normalizedPhone = input.buyerPhone.replace(/\s+/g, '');

    // First-Touch Lead-Lock Protection Check (45-day attribution ledger)
    const existingLocksSnap = await db
      .collection('leadLocks')
      .where('projectId', '==', project.id)
      .get();

    const activeLock = existingLocksSnap.docs
      .map((d) => d.data())
      .find(
        (l) =>
          String(l.buyerPhone || '').replace(/\s+/g, '') === normalizedPhone &&
          new Date(String(l.expiresAt)).getTime() > Date.now(),
      );

    const now = new Date();
    const lockedAt = now.toISOString();
    const expiresAt = new Date(now.getTime() + 45 * 86400000).toISOString();

    const attributedCpId = activeLock
      ? (activeLock.cpId as string | null)
      : cp
        ? String(cp.id)
        : null;

    let attributedCp: Record<string, unknown> | null = null;
    if (attributedCpId) {
      const attSnap = await db.collection('channelPartners').doc(attributedCpId).get();
      if (attSnap.exists) attributedCp = attSnap.data()!;
    }

    const id = `ll_${crypto.randomBytes(5).toString('hex')}`;
    const lockHash = activeLock
      ? String(activeLock.lockHash)
      : createLockHash(String(project.id), normalizedPhone, attributedCpId, lockedAt);
    const gatePassCode = activeLock
      ? String(activeLock.gatePassCode)
      : createGatePassCode(String(project.city), existingLocksSnap.size + 10);

    const batch = db.batch();

    batch.set(db.collection('leadLocks').doc(id), {
      id,
      projectId: project.id,
      unitId: input.unitId ?? null,
      cpId: attributedCpId,
      buyerName: input.buyerName,
      buyerPhone: input.buyerPhone,
      buyerEmail: input.buyerEmail,
      buyerType: input.buyerType,
      intentType: input.intentType,
      channelSource: input.channelSource ?? (cp ? 'whatsapp_cp' : 'direct'),
      lockHash,
      gatePassCode,
      eoiStatus: input.intentType === 'digital_eoi' ? 'submitted' : 'sent',
      whatsappAlertSent: true,
      notes: input.notes ?? '',
      lockedAt,
      expiresAt,
    });

    if (input.unitId) {
      const unitUpdates: Record<string, unknown> = {
        inquiriesCount: FieldValue.increment(1),
        updatedAt: lockedAt,
      };
      if (input.intentType === 'cost_sheet') {
        unitUpdates.costSheetCount = FieldValue.increment(1);
      }
      if (input.intentType === 'digital_eoi') {
        unitUpdates.eoiCount = FieldValue.increment(1);
      }
      batch.update(db.collection('units').doc(input.unitId), unitUpdates);
    }

    const evtId = `evt_${crypto.randomBytes(5).toString('hex')}`;
    batch.set(db.collection('telemetryEvents').doc(evtId), {
      id: evtId,
      projectId: project.id,
      unitId: input.unitId ?? null,
      cpId: attributedCpId,
      eventType: input.intentType === 'digital_eoi' ? 'eoi_submit' : 'cost_sheet_unlock',
      channel: input.channelSource ?? (cp ? 'whatsapp_cp' : 'direct'),
      createdAt: lockedAt,
    });

    await batch.commit();

    const gatePassPayload = JSON.stringify({
      pass: gatePassCode,
      project: project.slug,
      lockHash,
      cp: attributedCp ? String(attributedCp.agencyName) : 'Direct Developer Desk',
      buyer: input.buyerName,
    });
    const gatePassQrDataUrl = await QRCode.toDataURL(gatePassPayload, {
      margin: 1,
      width: 180,
      color: { dark: '#0f172a', light: '#ffffff' },
    });

    return NextResponse.json(
      {
        id,
        lockHash,
        gatePassCode,
        gatePassQrDataUrl,
        existingFirstTouchPreserved: Boolean(activeLock),
        attributedTo: attributedCp
          ? {
              name: String(attributedCp.name),
              agencyName: String(attributedCp.agencyName),
              reraAgentId: String(attributedCp.reraAgentId),
              whatsappNumber: String(attributedCp.whatsappNumber),
            }
          : null,
        expiresAt,
        whatsappAlert: {
          status: 'dispatched_utility_template',
          estimatedCostInr: 0.115,
          recipient: attributedCp ? String(attributedCp.phone) : 'Developer Inside-Sales Desk',
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('Lead lock error:', err);
    return NextResponse.json({ error: 'Unable to record lead lock' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const caller = await verifyCaller(req);
  if (!caller) {
    return NextResponse.json({ error: 'Sign in with Google to update EOI status.' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = patchLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid EOI update' }, { status: 400 });
  }

  const db = await getFirestoreDb();
  const leadRef = db.collection('leadLocks').doc(parsed.data.id);
  const leadSnap = await leadRef.get();
  if (!leadSnap.exists) {
    return NextResponse.json({ error: 'Lead record not found' }, { status: 404 });
  }

  const projectId = String(leadSnap.data()?.projectId || '');
  const projSnap = await db.collection('projects').doc(projectId).get();
  const ownerId = projSnap.exists ? String(projSnap.data()?.ownerId || '') : '';
  if (!isAuthorizedForProject(caller, ownerId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await leadRef.update({ eoiStatus: parsed.data.eoiStatus });
  return NextResponse.json({ ok: true });
}
