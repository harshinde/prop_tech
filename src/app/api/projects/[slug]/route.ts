import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getFirestoreDb } from '@/db';
import { getProjectBundleBySlug } from '@/db/queries';
import { isAuthorizedForProject, verifyCaller } from '@/lib/firebase-admin';

const patchProjectSchema = z.object({
  visibilityMode: z.enum(['full_transparent', 'status_gated_pricing', 'curated_scarcity']).optional(),
  reraNumber: z.string().min(4).max(80).optional(),
  possessionTimeline: z.string().min(2).max(80).optional(),
  tagline: z.string().min(4).max(260).optional(),
  masterplanMode: z.enum(['architectural_cad', 'aerial_overlay']).optional(),
  masterplanImageUrl: z
    .string()
    .max(780_000, 'Masterplan image exceeds 750 KB limit after compression')
    .refine(
      (val) =>
        val.startsWith('/images/') ||
        val.startsWith('https://') ||
        /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(val),
      'Masterplan image must be a PNG, JPEG, or WebP image',
    )
    .optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const caller = await verifyCaller(req);
  const initial = await getProjectBundleBySlug(slug, { includeLeadsPii: false });
  if (!initial) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  const canViewLeads = caller ? isAuthorizedForProject(caller, initial.ownerId) : false;
  const bundle = canViewLeads
    ? await getProjectBundleBySlug(slug, { includeLeadsPii: true })
    : initial;

  return NextResponse.json({
    ...bundle,
    canManage: canViewLeads,
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const caller = await verifyCaller(req);
  if (!caller) {
    return NextResponse.json({ error: 'Sign in with Google to update campaign settings.' }, { status: 401 });
  }

  const { slug } = await context.params;
  const body = await req.json();
  const parsed = patchProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid update payload' }, { status: 400 });
  }

  const db = await getFirestoreDb();
  const snap = await db.collection('projects').where('slug', '==', slug).limit(1).get();
  if (snap.empty) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  const doc = snap.docs[0];
  const ownerId = String(doc.data().ownerId || '');
  if (!isAuthorizedForProject(caller, ownerId)) {
    return NextResponse.json({ error: 'Forbidden: project owner or admin access required.' }, { status: 403 });
  }

  await doc.ref.update({
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  });

  const updated = await getProjectBundleBySlug(slug, { includeLeadsPii: true });
  return NextResponse.json({ ...updated, canManage: true });
}
