'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Sparkles,
  ArrowDownRight,
  Building2,
  Users,
  ShieldCheck,
  BarChart3,
  MessageCircle,
  Send,
  Compass,
  Layers,
} from 'lucide-react';
import { LayoutPitchLogo } from './LayoutPitchLogo';
import { AuthButton } from './AuthButton';
import { Breadcrumbs } from './Breadcrumbs';
import { captureEvent } from '@/lib/analytics';

export type PricingTrack = 'launch_pilot' | 'mandate_retainer' | 'enterprise_ipc' | 'cp_network';
export type InquiryRole = 'developer' | 'mandate_house' | 'ipc_industrial' | 'channel_partner';

interface TrackCard {
  id: Exclude<PricingTrack, 'cp_network'>;
  badge: string;
  title: string;
  audience: string;
  summary: string;
  highlighted?: boolean;
  defaultRole: InquiryRole;
  ctaLabel: string;
  includes: string[];
}

const TRACK_CARDS: TrackCard[] = [
  {
    id: 'launch_pilot',
    badge: 'Single Project / Phase',
    title: 'Launch Pilot',
    audience: 'For Plotted Estate, Commercial SCO & Boutique Industrial Developers',
    summary:
      'Start with one active launch phase—turning your sanctioned CAD layout and inventory sheet into a live, WhatsApp-ready interactive pitch room.',
    defaultRole: 'developer',
    ctaLabel: 'Request Pilot Quote',
    includes: [
      'Dedicated live project URL with mobile-first CAD & aerial masterplan',
      'Live unit availability sync, Vastu/dimension filters & instant cost sheets',
      'Co-branded Channel Partner links with 45-day lead lock & Gate Pass QRs',
      'Google Maps infrastructure corridor pins & verified RERA QR footer',
      'Hands-on CAD & inventory onboarding for your launch weekend',
    ],
  },
  {
    id: 'mandate_retainer',
    badge: 'Multi-Project Portfolio',
    title: 'Mandate Retainer',
    audience: 'For Mandate Houses & Sole-Selling Agencies',
    summary:
      'Equip your sales leadership and broker networks across multiple active launches with unified attribution, live demand heatmaps, and promoter-ready reporting.',
    highlighted: true,
    defaultRole: 'mandate_house',
    ctaLabel: 'Book Mandate Walkthrough',
    includes: [
      'Multi-project rollout across active developer mandates',
      'Unlimited co-branded partner links & scannable Site-Visit Gate Pass QRs',
      'Unit-level demand heatmaps & PLC pricing signals for every launch',
      'Promoter-ready weekly demand & channel attribution reports',
      'Dedicated onboarding support for new mandates and phase releases',
    ],
  },
  {
    id: 'enterprise_ipc',
    badge: 'Institutional & White-Label',
    title: 'Enterprise & Industrial IPC',
    audience: 'For Institutional Developers, Warehousing Funds & IPC Leasing Desks',
    summary:
      'Full white-label deployment tailored for Grade-A industrial parks, multi-phase townships, and corporate leasing desks pitching domestic and global occupiers.',
    defaultRole: 'ipc_industrial',
    ctaLabel: 'Request Enterprise Proposal',
    includes: [
      'Custom domain hosting & full white-label brand presentation',
      'Plug-and-play industrial utility, civil spec & occupier fit-out layers',
      'Two-way CRM & WhatsApp Business API integration architecture',
      'Scheduled drone progress overlays & custom yield/lease calculators',
      'Dedicated solutions architect & enterprise SLA support',
    ],
  },
];

const TRACK_LABELS: Record<PricingTrack, string> = {
  launch_pilot: 'Single-Project Launch Pilot',
  mandate_retainer: 'Multi-Project Mandate Retainer',
  enterprise_ipc: 'Enterprise & Industrial IPC',
  cp_network: 'Channel Partner Project Nomination',
};

const ROLE_OPTIONS: { value: InquiryRole; label: string }[] = [
  { value: 'developer', label: 'Developer / Promoter' },
  { value: 'mandate_house', label: 'Mandate House / Sole-Selling Agency' },
  { value: 'ipc_industrial', label: 'IPC / Industrial Park Leasing' },
  { value: 'channel_partner', label: 'Channel Partner / Broker Firm' },
];

export function PricingClient({
  initialTrack = 'launch_pilot',
  initialCorridorName,
  initialCorridorSlug,
  initialSourcePath = '/pricing',
}: {
  initialTrack?: PricingTrack;
  initialCorridorName?: string | null;
  initialCorridorSlug?: string | null;
  initialSourcePath?: string;
}) {
  const defaultRoleForTrack = (t: PricingTrack): InquiryRole => {
    if (t === 'mandate_retainer') return 'mandate_house';
    if (t === 'enterprise_ipc') return 'ipc_industrial';
    if (t === 'cp_network') return 'channel_partner';
    return 'developer';
  };

  const [track, setTrack] = useState<PricingTrack>(initialTrack);
  const [role, setRole] = useState<InquiryRole>(defaultRoleForTrack(initialTrack));
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [projectOrPortfolio, setProjectOrPortfolio] = useState('');
  const [city, setCity] = useState(initialCorridorName || '');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ referenceCode: string; message: string } | null>(null);

  const selectTrackAndScroll = (nextTrack: PricingTrack, nextRole: InquiryRole) => {
    setTrack(nextTrack);
    setRole(nextRole);
    setReceipt(null);
    setErrorMsg(null);
    const el = document.getElementById('inquire');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          role,
          companyName,
          projectOrPortfolio,
          city,
          contactPhone,
          contactEmail,
          track,
          corridorSlug: initialCorridorSlug || '',
          sourcePath: initialSourcePath,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Please review the required fields and submit again.');
        return;
      }
      setReceipt({
        referenceCode: data.referenceCode,
        message: data.message,
      });
      captureEvent('pricing_inquiry_submitted', {
        track,
        role,
        city,
        corridor_slug: initialCorridorSlug || null,
        source_path: initialSourcePath,
        reference_code: data.referenceCode,
      });
    } catch {
      setErrorMsg('Network issue while sending your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#F6F4EF]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="focus:outline-none">
            <LayoutPitchLogo subtitle="Plans & Pilot Onboarding" />
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/corridors"
              className="hidden items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition sm:inline-flex"
            >
              <Compass className="h-3.5 w-3.5 text-[#15803D]" />
              Corridors
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center rounded-full bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
            >
              Pricing
            </Link>
            <AuthButton />
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2c2a27] transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Pitch Studio
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-20 px-4 pt-10 sm:px-6 sm:pt-14">
        {/* Hero Section */}
        <section className="max-w-3xl space-y-4">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Pricing & Pilot Onboarding' },
            ]}
          />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 tp-eyebrow text-emerald-900">
            <Sparkles className="h-3.5 w-3.5" /> Flexible Pilot &amp; Rollout Models
          </span>
          <h1 className="font-serif text-4xl leading-[1.12] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
            Structured Around Your Launch Velocity
          </h1>
          <p className="text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
            Every LayoutPitch engagement is scoped to your asset class, phase size, and partner
            distribution goals. Share your project layout to receive a tailored interactive preview
            and pilot scope directly from our onboarding team.
          </p>
        </section>

        {/* 3 Consultative B2B Tracks */}
        <section className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {TRACK_CARDS.map((card) => (
              <article
                key={card.id}
                className={`flex flex-col justify-between rounded-3xl border p-7 transition ${
                  card.highlighted
                    ? 'border-[#151412] bg-[#151412] text-[#F6F4EF] shadow-lg'
                    : 'border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] shadow-xs'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-3 py-1 tp-eyebrow ${
                        card.highlighted
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-[#FAF9F6] text-[var(--ink-secondary)] border border-[var(--border-hairline)]'
                      }`}
                    >
                      {card.badge}
                    </span>
                  </div>

                  <div>
                    <h2
                      className={`font-serif text-3xl ${
                        card.highlighted ? 'text-white' : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {card.title}
                    </h2>
                    <p
                      className={`mt-1 text-xs font-semibold ${
                        card.highlighted ? 'text-amber-200' : 'text-[#15803D]'
                      }`}
                    >
                      {card.audience}
                    </p>
                    <p
                      className={`mt-3 text-sm leading-[1.7] ${
                        card.highlighted ? 'text-[#D6D3CD]' : 'text-[var(--ink-secondary)]'
                      }`}
                    >
                      {card.summary}
                    </p>
                  </div>

                  <ul
                    className={`space-y-2.5 border-t pt-5 text-xs ${
                      card.highlighted
                        ? 'border-white/15 text-[#F6F4EF]'
                        : 'border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {card.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            card.highlighted ? 'text-emerald-400' : 'text-[#15803D]'
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-2">
                  <button
                    type="button"
                    onClick={() => selectTrackAndScroll(card.id, card.defaultRole)}
                    className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold transition ${
                      card.highlighted
                        ? 'bg-white text-[#151412] hover:bg-[#EAE6DE]'
                        : 'bg-[#151412] text-white hover:bg-[#2c2a27]'
                    }`}
                  >
                    {card.ctaLabel}
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                  <p
                    className={`mt-2.5 text-center font-mono text-[10px] ${
                      card.highlighted ? 'text-[#A8A29E]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    Custom scope aligned to your launch timeline
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Channel Partner Free Access Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-6 py-5">
            <div className="flex items-start gap-3.5 max-w-3xl">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <p className="tp-eyebrow text-emerald-900">
                  Channel Partners &amp; Broker Networks • Free on Active Launches
                </p>
                <p className="mt-1 text-sm text-emerald-950">
                  Registered Channel Partners generate co-branded links, 45-day first-touch lead
                  locks, and Site-Visit Gate Pass QRs at zero cost across participating developer
                  projects.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => selectTrackAndScroll('cp_network', 'channel_partner')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 transition"
            >
              Nominate a Project You Sell
              <ArrowDownRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Embedded B2B Inquiry & Custom Demo Form */}
        <section
          id="inquire"
          className="scroll-mt-24 grid gap-8 rounded-3xl border border-[var(--border-hairline)] bg-white p-6 shadow-xs sm:p-10 lg:grid-cols-12"
        >
          {/* Left Onboarding Expectations Column */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="tp-eyebrow text-[#15803D]">
                Request a Tailored Walkthrough
              </p>
              <h2 className="mt-1.5 font-serif text-3xl text-[var(--ink-primary)] sm:text-4xl">
                See LayoutPitch on Your Own Project
              </h2>
              <p className="mt-2.5 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                Share a few details about your upcoming launch or mandate portfolio. Our team
                prepares an interactive layout preview and walks you through a pilot structure built
                for your sales desk.
              </p>
            </div>

            {initialCorridorName && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
                <p className="text-xs font-semibold text-emerald-800">
                  Corridor Context Attached
                </p>
                <p className="mt-1 font-semibold">{initialCorridorName}</p>
              </div>
            )}

            <ol className="space-y-4">
              <li className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FAF9F6] border border-[var(--border-hairline)] font-mono text-xs font-bold text-[var(--ink-primary)]">
                  1
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    Same-Day WhatsApp or Call Response
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    We connect within 24 hours to understand your asset stage (Early CAD,
                    Mid-Launch, or Ready Block) and CP network size.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FAF9F6] border border-[var(--border-hairline)] font-mono text-xs font-bold text-[var(--ink-primary)]">
                  2
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    Interactive Preview of Your Layout
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    Review a live mobile-friendly pitch built around your sanctioned plan, unit
                    dimensions, and Google Maps connectivity.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FAF9F6] border border-[var(--border-hairline)] font-mono text-xs font-bold text-[var(--ink-primary)]">
                  3
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    Launch-Ready Pilot Scope
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    Finalize a clean single-phase pilot or multi-project retainer tailored to your
                    go-live calendar.
                  </p>
                </div>
              </li>
            </ol>

            <div className="flex flex-wrap gap-4 border-t border-[var(--border-hairline)] pt-5 text-xs text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#15803D]" /> CAD &amp; Aerial Ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" /> 45-Day CP Lead Lock
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-[#15803D]" /> Live Demand Heatmaps
              </span>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-6 sm:p-7 lg:col-span-7">
            {receipt ? (
              <div className="flex h-full flex-col justify-center space-y-5 py-6">
                <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-semibold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4" />
                  Inquiry Confirmed • {receipt.referenceCode}
                </div>
                <h3 className="font-sans font-semibold tracking-[-0.01em] text-2xl text-[var(--ink-primary)]">
                  Thank you, {name.split(' ')[0]}—your inquiry is logged.
                </h3>
                <p className="text-sm leading-[1.7] text-[var(--ink-secondary)]">
                  {receipt.message} We have recorded your interest under{' '}
                  <strong className="text-[var(--ink-primary)]">{TRACK_LABELS[track]}</strong> for{' '}
                  <strong className="text-[var(--ink-primary)]">{companyName}</strong> ({city}).
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/studio"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#151412] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2c2a27] transition"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Explore Pitch Studio Now
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setReceipt(null);
                      setProjectOrPortfolio('');
                      setNotes('');
                    }}
                    className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-white px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Submit Another Project
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Selected Engagement Track Pills */}
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-muted)]">
                    Engagement Track
                  </label>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {(Object.keys(TRACK_LABELS) as PricingTrack[]).map((tKey) => {
                      const active = track === tKey;
                      return (
                        <button
                          key={tKey}
                          type="button"
                          onClick={() => {
                            setTrack(tKey);
                            setRole(defaultRoleForTrack(tKey));
                          }}
                          className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                            active
                              ? 'border-[#151412] bg-[#151412] text-white'
                              : 'border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                          }`}
                        >
                          {TRACK_LABELS[tKey]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inq-name"
                      className="block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Your Name *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      required
                      minLength={2}
                      placeholder="e.g. Vikram Deshmukh"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="tp-input mt-1.5"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-role"
                      className="block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Organization Type *
                    </label>
                    <select
                      id="inq-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as InquiryRole)}
                      className="tp-input mt-1.5"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inq-company"
                      className="block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Company / Agency Name *
                    </label>
                    <input
                      id="inq-company"
                      type="text"
                      required
                      minLength={2}
                      placeholder="e.g. Veridian Landcraft"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="tp-input mt-1.5"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-city"
                      className="block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Primary City / Corridor *
                    </label>
                    <input
                      id="inq-city"
                      type="text"
                      required
                      minLength={2}
                      placeholder="e.g. Devanahalli, Bengaluru"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="tp-input mt-1.5"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-phone"
                      className="block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      WhatsApp / Mobile Number *
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      required
                      minLength={8}
                      placeholder="+91 98XXX XXXXX"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="tp-input mt-1.5"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-email"
                      className="block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Work Email (Optional)
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      placeholder="name@company.com"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="tp-input mt-1.5"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-project"
                    className="block text-xs font-semibold text-[var(--ink-primary)]"
                  >
                    Project or Portfolio Name (Optional)
                  </label>
                  <input
                    id="inq-project"
                    type="text"
                    placeholder="e.g. 180-plot Phase 1 Launch or 6 Active Gurugram Mandates"
                    value={projectOrPortfolio}
                    onChange={(e) => setProjectOrPortfolio(e.target.value)}
                    className="tp-input mt-1.5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inq-notes"
                    className="block text-xs font-semibold text-[var(--ink-primary)]"
                  >
                    Launch Timeline &amp; Goals (Optional)
                  </label>
                  <textarea
                    id="inq-notes"
                    rows={3}
                    placeholder="Share your target launch date, asset type (Plotted / SCO / Industrial), or partner workflow goals..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="tp-input mt-1.5"
                  />
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
                  >
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#151412] px-6 py-3.5 text-xs font-semibold text-white hover:bg-[#2c2a27] disabled:opacity-60 transition"
                >
                  {submitting ? (
                    'Submitting Inquiry...'
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      Request Tailored Demo &amp; Pilot Quote
                    </>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                  <MessageCircle className="h-3.5 w-3.5 text-[#15803D]" />
                  Direct WhatsApp &amp; email response within 24 hours.
                </p>
              </form>
            )}
          </div>
        </section>

        {/* Crisp Native FAQ Section */}
        <section className="space-y-5 border-t border-[var(--border-hairline)] pt-12">
          <div>
            <p className="tp-eyebrow text-[var(--ink-muted)]">
              Common Onboarding Questions
            </p>
            <h2 className="mt-1 font-serif text-3xl text-[var(--ink-primary)]">
              What Teams Ask Before Launching a Pilot
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                q: 'What assets do we need to launch an early-stage pitch?',
                a: 'Your sanctioned CAD layout (or high-resolution masterplan PDF/PNG) and unit inventory sheet are enough to launch day one. Drone imagery and elevation renders can be layered in as construction progresses.',
              },
              {
                q: 'How fast can a project go live on LayoutPitch?',
                a: 'Standard single-phase projects move from sanctioned layout intake to a live, shareable interactive URL with co-branded partner links within 24 to 72 hours.',
              },
              {
                q: 'How are Channel Partner commissions protected?',
                a: 'Each verified partner receives a personalized co-branded link displaying their agency contact bar, paired with a timestamped 45-day first-touch lead lock and scannable Site-Visit Gate Pass QR code.',
              },
              {
                q: 'Can we validate on one phase before expanding across our portfolio?',
                a: 'Yes. Most developers and mandate houses begin with a focused single-phase Launch Pilot to measure WhatsApp engagement, NRI cost-sheet requests, and CP adoption before rolling out across multiple launches.',
              },
            ].map((faq) => (
              <details
                key={faq.q}
                open
                className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6"
              >
                <summary className="cursor-pointer list-none font-sans font-semibold tracking-[-0.01em] text-lg text-[var(--ink-primary)]">
                  {faq.q}
                </summary>
                <p className="mt-2 text-sm leading-[1.7] text-[var(--ink-secondary)]">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Bottom Cross-Links */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[#FAF9F6] px-6 py-5 text-xs">
          <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
            <Building2 className="h-4 w-4 text-[#15803D]" />
            <span>
              Want to inspect live sample showcases first? Explore Early CAD, Mid-Stage SCO, and
              Late-Stage Industrial demos on the Hub.
            </span>
          </div>
          <Link href="/" className="font-semibold text-[var(--ink-primary)] underline underline-offset-4">
            Back to LayoutPitch Hub →
          </Link>
        </section>
      </main>
    </div>
  );
}
