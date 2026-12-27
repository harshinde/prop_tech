import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getFirestoreDb } from '@/db';
import { isAuthorizedForProject, verifyCaller } from '@/lib/firebase-admin';

const patchUnitSchema = z.object({
  status: z.enum(['available', 'on_hold', 'sold', 'upcoming']).optional(),
  priceInr: z.number().positive().optional(),
  rateLabel: z.string().min(2).max(80).optional(),
  label: z.string().min(2).max(160).optional(),
  polygonPoints: z.array(z.tuple([z.number(), z.number()])).min(3).max(40).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const caller = await verifyCaller(req);
  if (!caller) {
    return NextResponse.json({ error: 'Sign in with Google to update unit inventory.' }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchUnitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid unit update payload', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const db = await getFirestoreDb();
  const unitRef = db.collection('units').doc(id);
  const unitSnap = await unitRef.get();
  if (!unitSnap.exists) {
    return NextResponse.json({ error: 'Unit not found' }, { status: 404 });
  }

  const projectId = String(unitSnap.data()?.projectId || '');
  const projSnap = await db.collection('projects').doc(projectId).get();
  const ownerId = projSnap.exists ? String(projSnap.data()?.ownerId || '') : '';

  if (!isAuthorizedForProject(caller, ownerId)) {
    return NextResponse.json(
      { error: 'Forbidden: only the project owner or admin can modify live inventory.' },
      { status: 403 },
    );
  }

  await unitRef.update({
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  });

  const updated = (await unitRef.get()).data();
  return NextResponse.json({ unit: updated });
}
