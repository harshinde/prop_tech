import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LayoutPitchLogo } from '@/components/LayoutPitchLogo';

export const metadata: Metadata = {
  title: 'Terms of Service — LayoutPitch',
  description: 'Terms governing use of the LayoutPitch real estate masterplan and attribution platform.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="focus:outline-none">
            <LayoutPitchLogo subtitle="Terms of Service" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-12 sm:px-6 sm:pt-16">
        <article className="rounded-3xl border border-[var(--border-hairline)] bg-white p-8 sm:p-12 space-y-8">
          <header className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
            <p className="tp-eyebrow text-[#15803D]">Platform Terms</p>
            <h1 className="font-serif text-4xl text-[var(--ink-primary)]">Terms of Service</h1>
            <p className="text-sm text-[var(--ink-muted)]">Effective Date: December 30, 2026</p>
          </header>

          <section className="space-y-3 text-sm leading-[1.7] text-[var(--ink-secondary)]">
            <h2 className="font-serif text-2xl text-[var(--ink-primary)]">1. Platform Scope</h2>
            <p>
              LayoutPitch provides software tools for real estate developers, mandate houses, and
              registered Channel Partners to publish interactive site layouts, share unit cost
              sheets, and log first-touch buyer attribution. LayoutPitch is a technology platform
              and does not act as a real estate broker, promoter, or legal advisor.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-[1.7] text-[var(--ink-secondary)]">
            <h2 className="font-serif text-2xl text-[var(--ink-primary)]">
              2. Accuracy &amp; RERA Compliance
            </h2>
            <p>
              Project owners and authorized representatives are solely responsible for the accuracy
              of uploaded CAD plans, unit dimensions, pricing guides, and state RERA disclosures.
              Sample showcases on LayoutPitch are labeled as illustrative references only.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-[1.7] text-[var(--ink-secondary)]">
            <h2 className="font-serif text-2xl text-[var(--ink-primary)]">3. Contact</h2>
            <p>
              For questions regarding these terms or enterprise service agreements, contact{' '}
              <a
                href="mailto:harshinde@gmail.com"
                className="font-semibold text-[var(--ink-primary)] underline underline-offset-4"
              >
                harshinde@gmail.com
              </a>
              .
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
