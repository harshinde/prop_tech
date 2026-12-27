import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { z } from 'zod';
import { getFirestoreDb } from '@/db';
import { getAllProjectsWithSummary } from '@/db/queries';
import { verifyCaller } from '@/lib/firebase-admin';

const createProjectSchema = z.object({
  name: z.string().min(2).max(140),
  slug: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/),
  developerName: z.string().min(2).max(140),
  tagline: z.string().min(4).max(260),
  description: z.string().min(10).max(2000),
  assetType: z.enum(['plotted_estate', 'commercial_sco', 'industrial_park']),
  theme: z.enum(['editorial_luxury', 'executive_slate', 'institutional_precision']).optional(),
  city: z.string().min(2).max(80),
  microMarket: z.string().min(2).max(120),
  state: z.string().min(2).max(80),
  lat: z.number(),
  lng: z.number(),
  reraNumber: z.string().min(4).max(80),
  reraPortalUrl: z.string().url().optional(),
  possessionTimeline: z.string().min(2).max(80),
  totalAreaLabel: z.string().min(2).max(120),
  lifecycleStage: z.enum(['early_stage', 'mid_stage', 'late_stage']).optional(),
  masterplanMode: z.enum(['architectural_cad', 'aerial_concept', 'completed_aerial']).optional(),
  mediaProvenance: z.string().max(140).optional(),
  visibilityMode: z.enum(['full_transparent', 'status_gated_pricing', 'curated_scarcity']).optional(),
  beforeImageUrl: z.string().optional(),
  afterImageUrl: z.string().optional(),
  highlights: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
  landmarks: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        category: z.enum(['airport', 'metro', 'highway', 'business_hub', 'social']),
        driveTime: z.string(),
        distanceKm: z.number(),
        lat: z.number(),
        lng: z.number(),
      }),
    )
    .optional(),
  units: z
    .array(
      z.object({
        code: z.string(),
        label: z.string(),
        phase: z.string().default('Phase 1'),
        category: z.string(),
        status: z.enum(['available', 'on_hold', 'sold', 'upcoming']).default('available'),
        areaValue: z.number(),
        areaUnit: z.string(),
        dimensions: z.string(),
        priceInr: z.number(),
        rateLabel: z.string(),
        facing: z.string(),
        roadWidth: z.string(),
        attributes: z.record(z.string(), z.union([z.string(), z.boolean()])).optional(),
        polygonPoints: z.array(z.tuple([z.number(), z.number()])),
      }),
    )
    .optional(),
});

const DEFAULT_ASSETS = {
  plotted_estate: {
    before: '/assets/solara-before.jpg',
    after: '/assets/solara-after.jpg',
    theme: 'editorial_luxury' as const,
  },
  commercial_sco: {
    before: '/assets/apex-before.jpg',
    after: '/assets/apex-after.jpg',
    theme: 'executive_slate' as const,
  },
  industrial_park: {
    before: '/assets/vayu-before.jpg',
    after: '/assets/vayu-after.jpg',
    theme: 'institutional_precision' as const,
  },
};

export async function GET() {
  const data = await getAllProjectsWithSummary();
  return NextResponse.json({ projects: data });
}

export async function POST(req: NextRequest) {
  try {
    const caller = await verifyCaller(req);
    if (!caller) {
      return NextResponse.json(
        { error: 'Sign in with Google to publish a live project.' },
        { status: 401 },
      );
    }

    const body = await req.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid project payload', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const input = parsed.data;
    const db = await getFirestoreDb();

    const dup = await db.collection('projects').where('slug', '==', input.slug).limit(1).get();
    if (!dup.empty) {
      return NextResponse.json({ error: 'A project with this slug already exists.' }, { status: 409 });
    }

    const nowIso = new Date().toISOString();
    const projectId = `proj_${crypto.randomBytes(4).toString('hex')}`;
    const defaults = DEFAULT_ASSETS[input.assetType];
    const batch = db.batch();

    batch.set(db.collection('projects').doc(projectId), {
      id: projectId,
      slug: input.slug,
      ownerId: caller.uid,
      isDemo: false,
      lifecycleStage: input.lifecycleStage ?? 'early_stage',
      masterplanMode: input.masterplanMode ?? 'architectural_cad',
      mediaProvenance: input.mediaProvenance ?? 'Promoter-Supplied Layout & Assets',
      name: input.name,
      developerName: input.developerName,
      tagline: input.tagline,
      description: input.description,
      assetType: input.assetType,
      theme: input.theme ?? defaults.theme,
      city: input.city,
      microMarket: input.microMarket,
      state: input.state,
      lat: input.lat,
      lng: input.lng,
      reraNumber: input.reraNumber,
      reraPortalUrl: input.reraPortalUrl ?? 'https://rera.mohua.gov.in/',
      reraVerified: true,
      possessionTimeline: input.possessionTimeline,
      totalAreaLabel: input.totalAreaLabel,
      visibilityMode: input.visibilityMode ?? 'status_gated_pricing',
      beforeImageUrl: input.beforeImageUrl ?? defaults.before,
      afterImageUrl: input.afterImageUrl ?? defaults.after,
      masterplanImageUrl: input.afterImageUrl ?? defaults.after,
      highlights: input.highlights ?? [
        { label: 'Asset Class', value: input.assetType.replace('_', ' ') },
        { label: 'RERA Status', value: 'Verified' },
      ],
      landmarks: input.landmarks ?? [],
      progressTimeline: [
        {
          phase: 'RERA Registration & Sanctions',
          date: 'Current',
          status: 'completed',
          detail: `Registered under ${input.reraNumber}.`,
        },
        {
          phase: 'Site Infrastructure & Handover',
          date: input.possessionTimeline,
          status: 'in_progress',
          detail: 'Active campaign live on LayoutPitch.',
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    if (input.units && input.units.length > 0) {
      for (const u of input.units) {
        const unitId = `u_${crypto.randomBytes(4).toString('hex')}`;
        batch.set(db.collection('units').doc(unitId), {
          id: unitId,
          projectId,
          code: u.code,
          label: u.label,
          phase: u.phase,
          category: u.category,
          status: u.status,
          areaValue: u.areaValue,
          areaUnit: u.areaUnit,
          dimensions: u.dimensions,
          priceInr: u.priceInr,
          rateLabel: u.rateLabel,
          facing: u.facing,
          roadWidth: u.roadWidth,
          attributes: u.attributes ?? {},
          polygonPoints: u.polygonPoints,
          viewsCount: 0,
          inquiriesCount: 0,
          costSheetCount: 0,
          eoiCount: 0,
          updatedAt: nowIso,
        });
      }
    }

    await batch.commit();
    return NextResponse.json({ id: projectId, slug: input.slug }, { status: 201 });
  } catch (err) {
    console.error('Create project error:', err);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}
