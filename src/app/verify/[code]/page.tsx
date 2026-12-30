import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ShieldCheck,
  AlertTriangle,
  Calendar,
  Building2,
  MapPin,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
} from 'lucide-react';
import { getFirestoreDb } from '@/db';
import { LayoutPitchLogo } from '@/components/LayoutPitchLogo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Site-Visit Gate Pass Verification — LayoutPitch',
  description: 'Verify first-touch Channel Partner attribution and Site-Visit Gate Pass validity.',
  robots: { index: false, follow: false },
};

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return `••••••${digits.slice(-4)}`;
}

export default async function VerifyGatePassPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();

  const db = await getFirestoreDb();
  const snap = await db
    .collection('leadLocks')
    .where('gatePassCode', '==', normalizedCode)
    .limit(1)
    .get();

  if (snap.empty) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-xl space-y-6">
          <Link href="/" className="inline-block">
            <LayoutPitchLogo subtitle="Gate Pass Verification" />
          </Link>

          <div className="rounded-3xl border border-amber-200 bg-white p-8 shadow-xs space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
              <AlertTriangle className="h-3.5 w-3.5" /> Gate Pass Not Found
            </span>
            <h1 className="font-serif text-3xl text-[var(--ink-primary)]">
              No active attribution record for <span className="font-mono">{normalizedCode}</span>
            </h1>
            <p className="text-sm leading-[1.7] text-[var(--ink-secondary)]">
              Double-check the Gate Pass code or ask the buyer or Channel Partner to open their
              LayoutPitch confirmation receipt and scan again.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2c2a27]"
            >
              Return to LayoutPitch <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const lead = snap.docs[0].data();
  const [projSnap, unitSnap, cpSnap] = await Promise.all([
    lead.projectId ? db.collection('projects').doc(String(lead.projectId)).get() : null,
    lead.unitId ? db.collection('units').doc(String(lead.unitId)).get() : null,
    lead.cpId ? db.collection('channelPartners').doc(String(lead.cpId)).get() : null,
  ]);

  const project = projSnap?.exists ? projSnap.data() : null;
  const unit = unitSnap?.exists ? unitSnap.data() : null;
  const cp = cpSnap?.exists ? cpSnap.data() : null;

  const expiresAt = new Date(String(lead.expiresAt));
  const lockedAt = new Date(String(lead.lockedAt));
  const isActive = expiresAt.getTime() > Date.now();
  const daysRemaining = Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / 86400000));

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-block">
            <LayoutPitchLogo subtitle="Sales Gallery Check-In" />
          </Link>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              isActive
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            {isActive ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" /> Active Attribution ({daysRemaining}d left)
              </>
            ) : (
              <>
                <Clock3 className="h-3.5 w-3.5" /> 45-Day Window Expired
              </>
            )}
          </span>
        </div>

        <article className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-white shadow-xs">
          {/* Dark Verification Header */}
          <div className="bg-[#151412] p-6 text-[#F6F4EF] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified First-Touch Gate Pass
              </span>
              <span className="font-mono text-sm font-bold tracking-wider text-white">
                {normalizedCode}
              </span>
            </div>

            <h1 className="mt-4 font-serif text-3xl text-white sm:text-4xl">
              {project ? String(project.name) : 'Registered Project'}
            </h1>
            {project && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#D6D3CD]">
                <MapPin className="h-4 w-4 text-emerald-400" />
                {String(project.developerName)} • {String(project.microMarket)}, {String(project.city)}
              </p>
            )}
          </div>

          {/* Attribution & Check-In Details */}
          <div className="space-y-6 p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-4">
                <p className="text-xs font-medium text-[var(--ink-muted)]">Registered Visitor</p>
                <p className="mt-1 text-base font-semibold text-[var(--ink-primary)]">
                  {String(lead.buyerName)}
                </p>
                <p className="mt-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                  Phone {maskPhone(String(lead.buyerPhone || ''))} •{' '}
                  {String(lead.buyerType || 'domestic').toUpperCase()}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-xs font-medium text-emerald-900">Attributed Partner</p>
                {cp ? (
                  <>
                    <p className="mt-1 text-base font-semibold text-emerald-950">
                      {String(cp.agencyName)}
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-900">
                      {String(cp.name)} • RERA <span className="font-mono">{String(cp.reraAgentId)}</span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-1 text-base font-semibold text-emerald-950">
                      Direct Developer Desk
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-900">No external broker attribution</p>
                  </>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
                <p className="text-xs font-medium text-[var(--ink-muted)]">Unit of Interest</p>
                <p className="mt-1 font-mono text-sm font-bold text-[var(--ink-primary)]">
                  {unit ? String(unit.code) : 'General Project Visit'}
                </p>
                {unit && (
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    {Number(unit.areaValue).toLocaleString('en-IN')} {String(unit.areaUnit)} •{' '}
                    {String(unit.facing)}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
                <p className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)]">
                  <Calendar className="h-3.5 w-3.5" /> Locked On
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-[var(--ink-primary)]">
                  {lockedAt.toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  Valid until{' '}
                  {expiresAt.toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
                <p className="text-xs font-medium text-[var(--ink-muted)]">SHA-256 Lock Hash</p>
                <p className="mt-1 truncate font-mono text-xs font-semibold text-[var(--ink-primary)]">
                  {String(lead.lockHash)}
                </p>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  Immutable first-touch ledger
                </p>
              </div>
            </div>

            {project && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-5">
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                  <Building2 className="h-4 w-4 text-[#15803D]" />
                  RERA: <span className="font-mono font-semibold text-[var(--ink-primary)]">{String(project.reraNumber)}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/pitch/${String(project.slug)}${cp ? `/p/${String(cp.slug)}` : ''}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Open Live Masterplan <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/dashboard/${String(project.slug)}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2c2a27]"
                  >
                    Campaign Ledger <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
