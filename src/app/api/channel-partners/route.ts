import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { z } from 'zod';
import { getFirestoreDb } from '@/db';
import { getAllChannelPartners } from '@/db/queries';
import { verifyCaller } from '@/lib/firebase-admin';

const createCpSchema = z.object({
  name: z.string().min(2).max(120),
  agencyName: z.string().min(2).max(160),
  reraAgentId: z.string().min(4).max(80),
  phone: z.string().min(8).max(24),
  city: z.string().min(2).max(80),
});

export async function GET() {
  const channelPartners = await getAllChannelPartners();
  return NextResponse.json({ channelPartners });
}

export async function POST(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) {
      return NextResponse.json(
        { error: 'Sign in with Google to mint a verified Channel Partner link.' },
        { status: 401 },
      );
    }

    const body = await req.json();
    const parsed = createCpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid Channel Partner details', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const input = parsed.data;
    const baseSlug = input.agencyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 28);
    const slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
    const id = `cp_${crypto.randomBytes(4).toString('hex')}`;
    const initials = input.name
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('');
    const whatsappNumber = input.phone.replace(/[^0-9]/g, '');

    const record = {
      id,
      slug,
      ownerId: caller.uid,
      name: input.name,
      agencyName: input.agencyName,
      reraAgentId: input.reraAgentId,
      phone: input.phone,
      whatsappNumber,
      city: input.city,
      initials: initials || 'CP',
      verified: true,
      createdAt: new Date().toISOString(),
    };

    const db = await getFirestoreDb();
    await db.collection('channelPartners').doc(id).set(record);

    return NextResponse.json({ channelPartner: record }, { status: 201 });
  } catch (err) {
    console.error('Create CP error:', err);
    return NextResponse.json({ error: 'Unable to register Channel Partner' }, { status: 500 });
  }
}
