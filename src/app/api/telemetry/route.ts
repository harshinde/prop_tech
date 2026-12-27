import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { getFirestoreDb } from '@/db';

const telemetrySchema = z.object({
  projectId: z.string().min(1).max(64),
  unitId: z.string().max(64).nullable().optional(),
  cpSlug: z.string().max(64).nullable().optional(),
  eventType: z.enum([
    'pitch_open',
    'vision_reveal_drag',
    'unit_click',
    'map_landmark_click',
    'cost_sheet_unlock',
    'eoi_submit',
    'whatsapp_share',
  ]),
  channel: z.string().max(40).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = telemetrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid telemetry event' }, { status: 400 });
    }

    const db = await getFirestoreDb();
    const input = parsed.data;
    let cpId: string | null = null;
    if (input.cpSlug) {
      const cpSnap = await db
        .collection('channelPartners')
        .where('slug', '==', input.cpSlug)
        .limit(1)
        .get();
      if (!cpSnap.empty) cpId = String(cpSnap.docs[0].data().id);
    }

    const nowIso = new Date().toISOString();
    const evtId = `evt_${crypto.randomBytes(5).toString('hex')}`;
    const batch = db.batch();

    batch.set(db.collection('telemetryEvents').doc(evtId), {
      id: evtId,
      projectId: input.projectId,
      unitId: input.unitId ?? null,
      cpId,
      eventType: input.eventType,
      channel: input.channel ?? (cpId ? 'whatsapp_cp' : 'direct'),
      createdAt: nowIso,
    });

    if (input.unitId && input.eventType === 'unit_click') {
      batch.update(db.collection('units').doc(input.unitId), {
        viewsCount: FieldValue.increment(1),
        updatedAt: nowIso,
      });
    }

    await batch.commit();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Telemetry error:', err);
    return NextResponse.json({ error: 'Failed to record telemetry' }, { status: 500 });
  }
}
