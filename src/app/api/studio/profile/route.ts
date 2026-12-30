import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getFirestoreDb } from '@/db';
import { verifyCaller } from '@/lib/firebase-admin';

const profileSchema = z.object({
  persona: z.enum(['developer', 'mandate_house', 'channel_partner']),
  organizationName: z.string().trim().max(120).optional(),
});

export async function GET(req: NextRequest) {
  const caller = await verifyCaller(req);
  if (!caller) {
    return NextResponse.json({ profile: null }, { status: 200 });
  }

  const db = await getFirestoreDb();
  const snap = await db.collection('studioProfiles').doc(caller.uid).get();
  if (!snap.exists) {
    return NextResponse.json({ profile: null }, { status: 200 });
  }

  return NextResponse.json({ profile: snap.data() }, { status: 200 });
}

export async function PATCH(req: NextRequest) {
  const caller = await verifyCaller(req);
  if (!caller) {
    return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid persona selection' }, { status: 400 });
  }

  const db = await getFirestoreDb();
  const now = new Date().toISOString();
  const payload = {
    uid: caller.uid,
    email: caller.email ?? null,
    persona: parsed.data.persona,
    organizationName: parsed.data.organizationName ?? '',
    updatedAt: now,
  };

  await db.collection('studioProfiles').doc(caller.uid).set(payload, { merge: true });
  return NextResponse.json({ profile: payload }, { status: 200 });
}
