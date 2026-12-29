import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminFirestore, verifyCaller } from '@/lib/firebase-admin';

const CreateInquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100),
  role: z.enum(['developer', 'mandate_house', 'ipc_industrial', 'channel_partner']),
  companyName: z.string().trim().min(2, 'Please enter your company or agency name.').max(120),
  projectOrPortfolio: z.string().trim().max(160).optional().default(''),
  city: z.string().trim().min(2, 'Please enter your primary city or corridor.').max(80),
  contactPhone: z
    .string()
    .trim()
    .min(8, 'Please enter a valid WhatsApp or phone number.')
    .max(24),
  contactEmail: z
    .string()
    .trim()
    .max(120)
    .optional()
    .default('')
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email address.'),
  track: z.enum(['launch_pilot', 'mandate_retainer', 'enterprise_ipc', 'cp_network']),
  corridorSlug: z.string().trim().max(80).optional().default(''),
  sourcePath: z.string().trim().max(160).optional().default('/pricing'),
  notes: z.string().trim().max(600).optional().default(''),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'Please check the required fields and try again.',
          issues: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const input = parsed.data;
    const db = getAdminFirestore();
    const id = `inq_${crypto.randomBytes(5).toString('hex')}`;
    const referenceCode = `LP-INQ-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const createdAt = new Date().toISOString();

    await db.collection('b2bInquiries').doc(id).set({
      id,
      referenceCode,
      name: input.name,
      role: input.role,
      companyName: input.companyName,
      projectOrPortfolio: input.projectOrPortfolio,
      city: input.city,
      contactPhone: input.contactPhone,
      contactEmail: input.contactEmail,
      track: input.track,
      corridorSlug: input.corridorSlug,
      sourcePath: input.sourcePath,
      notes: input.notes,
      status: 'new',
      createdAt,
    });

    return NextResponse.json(
      {
        inquiryId: id,
        referenceCode,
        createdAt,
        message: 'Inquiry received. Our team will reach out on WhatsApp or email within 24 hours.',
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('POST /api/inquiries error:', error);
    return NextResponse.json(
      { error: 'Unable to submit your inquiry right now. Please try again shortly.' },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller || !caller.isAdmin) {
      return NextResponse.json(
        { error: 'Admin Google Sign-In required to view inbound B2B inquiries.' },
        { status: caller ? 403 : 401 },
      );
    }

    const db = getAdminFirestore();
    const snap = await db.collection('b2bInquiries').limit(100).get();
    const inquiries = snap.docs
      .map((d) => d.data())
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    return NextResponse.json({ inquiries });
  } catch (error) {
    console.error('GET /api/inquiries error:', error);
    return NextResponse.json({ error: 'Failed to load inquiries' }, { status: 500 });
  }
}
