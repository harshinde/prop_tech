import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LayoutPitchLogo } from '@/components/LayoutPitchLogo';

export const metadata: Metadata = {
  title: 'Privacy Policy — LayoutPitch',
  description:
    'How LayoutPitch collects, uses, and protects account, project, and buyer inquiry data.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="focus:outline-none">
            <LayoutPitchLogo subtitle="Privacy Policy" />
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
            <p className="tp-eyebrow text-[#15803D]">Legal &amp; Data Protection</p>
            <h1 className="font-serif text-4xl text-[var(--ink-primary)]">Privacy Policy</h1>
            <p className="text-sm text-[var(--ink-muted)]">Effective Date: December 30, 2026</p>
          </header>

          <section className="space-y-3 text-sm leading-[1.7] text-[var(--ink-secondary)]">
            <h2 className="font-serif text-2xl text-[var(--ink-primary)]">1. Information We Collect</h2>
            <p>
              LayoutPitch collects only the information necessary to operate interactive real estate
              masterplans, Channel Partner attribution ledgers, and B2B pilot onboarding:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Workspace Account Details:</strong> When developers, mandate houses, or
                channel partners sign in with Google, we receive your name, email address, and
                account identifier to authenticate workspace access.
              </li>
              <li>
                <strong>Project &amp; Inventory Data:</strong> Masterplan layouts, unit pricing,
                dimensions, and RERA registration numbers uploaded by authorized project owners.
              </li>
              <li>
                <strong>Buyer &amp; B2B Inquiries:</strong> Contact details voluntarily submitted
                when unlocking a unit cost sheet, requesting a Site-Visit Gate Pass, or submitting a
                pilot inquiry on <code className="font-mono text-xs">/pricing</code>.
              </li>
            </ul>
          </section>

          <section className="space-y-3 text-sm leading-[1.7] text-[var(--ink-secondary)]">
            <h2 className="font-serif text-2xl text-[var(--ink-primary)]">
              2. How We Use &amp; Protect Your Data
            </h2>
            <p>
              Your data is used exclusively to deliver interactive pitch links, record timestamped
              first-touch Channel Partner attribution, and respond to your inquiries. LayoutPitch
              does not sell buyer leads or developer inventory data to third-party ad networks or
              competing projects. All workspace data is hosted on Google Cloud infrastructure with
              strict server-side access controls.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-[1.7] text-[var(--ink-secondary)]">
            <h2 className="font-serif text-2xl text-[var(--ink-primary)]">
              3. Data Ownership &amp; Deletion
            </h2>
            <p>
              Developers and mandate houses retain full ownership of their uploaded plans,
              inventory sheets, and buyer demand records. To request data export or account deletion
              at any time, email{' '}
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
