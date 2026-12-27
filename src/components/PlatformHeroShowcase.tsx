'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowDownRight,
  Compass,
  Flame,
  ShieldCheck,
  MessageCircle,
  Pause,
  Play,
} from 'lucide-react';

interface HeroSlide {
  id: string;
  personaTab: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  ctaHref: string;
  visualType: 'cad_masterplan' | 'demand_heatmap' | 'cp_lead_lock';
  previewCaption: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'developers',
    personaTab: 'Developers & Promoters',
    eyebrow: 'For Developers & Promoters',
    headline: 'Sell faster with live interactive masterplans.',
    subheadline:
      'Give domestic and NRI buyers one shareable project link with real-time availability, sanctioned CAD layouts, and instant cost sheets—from raw land to ready possession.',
    ctaLabel: 'Build Your Pitch in Studio',
    ctaHref: '/studio',
    visualType: 'cad_masterplan',
    previewCaption: 'Early-stage CAD layout • Interactive availability & Vastu specs',
  },
  {
    id: 'mandates',
    personaTab: 'Mandate Houses & IPCs',
    eyebrow: 'For Mandate Houses & IPCs',
    headline: 'Turn project launches into live, trackable sales campaigns.',
    subheadline:
      'Built for plotted estates, commercial SCO plazas, and Grade-A warehousing parks. See which units attract peak buyer demand and price every release off live data.',
    ctaLabel: 'Open Live Demand Dashboard',
    ctaHref: '/dashboard/apex-84',
    visualType: 'demand_heatmap',
    previewCaption: 'Mid-stage campaign intelligence • Unit heat & channel attribution',
  },
  {
    id: 'partners',
    personaTab: 'Channel Partners & Brokers',
    eyebrow: 'For Channel Partners & Broker Networks',
    headline: 'Align developers, brokers, and buyers on one live link.',
    subheadline:
      'Every broker shares a co-branded WhatsApp link with their own contact bar, a 45-day first-touch lead lock, and a scannable Site-Visit Gate Pass—ending commission disputes.',
    ctaLabel: 'Preview Co-Branded CP Pitch',
    ctaHref: '/pitch/solara-grove/p/sharma-realty',
    visualType: 'cp_lead_lock',
    previewCaption: 'Partner-safe distribution • Verified attribution & Gate Pass QR',
  },
];

function SlideVisual({ type }: { type: HeroSlide['visualType'] }) {
  if (type === 'cad_masterplan') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#FAF8F3] p-5 text-[#151412]">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-mono uppercase tracking-wider text-[var(--ink-muted)]">
            Architectural CAD Site Plan • Phase 1
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
            Live Sync
          </span>
        </div>

        {/* Crisp Vector CAD Site Plan Preview */}
        <svg viewBox="0 0 420 230" className="mt-3 h-[215px] w-full" aria-hidden="true">
          <rect x="8" y="8" width="404" height="214" rx="10" fill="#F4F0E6" stroke="#151412" strokeOpacity="0.16" />
          {/* Internal Boulevard */}
          <path d="M 18 165 L 402 165" stroke="#151412" strokeWidth="18" strokeOpacity="0.09" />
          <path d="M 210 18 L 210 212" stroke="#151412" strokeWidth="14" strokeOpacity="0.09" />
          <text x="210" y="169" textAnchor="middle" fontSize="8" fill="#57534E" fontFamily="monospace">
            60 FT PALM AVENUE
          </text>

          {/* Left Plot Blocks */}
          <rect x="26" y="26" width="76" height="54" rx="4" fill="#15803d" fillOpacity="0.20" stroke="#15803d" strokeWidth="1.5" />
          <text x="64" y="51" textAnchor="middle" fontSize="11" fontWeight="700" fill="#151412" fontFamily="monospace">P-01</text>
          <text x="64" y="64" textAnchor="middle" fontSize="8" fill="#15803d" fontFamily="monospace">3,200 sf • E</text>

          <rect x="112" y="26" width="76" height="54" rx="4" fill="#b45309" fillOpacity="0.22" stroke="#b45309" strokeWidth="1.5" />
          <text x="150" y="51" textAnchor="middle" fontSize="11" fontWeight="700" fill="#151412" fontFamily="monospace">P-02</text>
          <text x="150" y="64" textAnchor="middle" fontSize="8" fill="#92400e" fontFamily="monospace">ON HOLD</text>

          <rect x="26" y="92" width="76" height="54" rx="4" fill="#b91c1c" fillOpacity="0.16" stroke="#b91c1c" strokeWidth="1.5" />
          <text x="64" y="117" textAnchor="middle" fontSize="11" fontWeight="700" fill="#151412" fontFamily="monospace">P-03</text>
          <text x="64" y="130" textAnchor="middle" fontSize="8" fill="#991b1b" fontFamily="monospace">SOLD</text>

          <rect x="112" y="92" width="76" height="54" rx="4" fill="#15803d" fillOpacity="0.34" stroke="#151412" strokeWidth="2" />
          <text x="150" y="117" textAnchor="middle" fontSize="11" fontWeight="700" fill="#151412" fontFamily="monospace">P-06</text>
          <text x="150" y="130" textAnchor="middle" fontSize="8" fill="#151412" fontFamily="monospace">CORNER • N</text>

          {/* Right Park & Clubhouse Footprint */}
          <rect x="232" y="26" width="160" height="62" rx="6" fill="#0f6a62" fillOpacity="0.10" stroke="#0f6a62" strokeDasharray="4 3" />
          <text x="312" y="55" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0f6a62" fontFamily="monospace">
            CENTRAL PARK &amp; CLUBHOUSE
          </text>
          <text x="312" y="69" textAnchor="middle" fontSize="8" fill="#57534E" fontFamily="monospace">
            48% OPEN LANDSCAPED ZONE
          </text>

          <rect x="232" y="100" width="76" height="46" rx="4" fill="#15803d" fillOpacity="0.20" stroke="#15803d" strokeWidth="1.5" />
          <text x="270" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill="#151412" fontFamily="monospace">P-11</text>
          <text x="270" y="135" textAnchor="middle" fontSize="8" fill="#15803d" fontFamily="monospace">PARK VIEW</text>

          <rect x="316" y="100" width="76" height="46" rx="4" fill="#475569" fillOpacity="0.16" stroke="#475569" strokeWidth="1.5" />
          <text x="354" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill="#151412" fontFamily="monospace">P-12</text>
          <text x="354" y="135" textAnchor="middle" fontSize="8" fill="#475569" fontFamily="monospace">PHASE 2</text>

          {/* Scale Bar & North Arrow */}
          <line x1="26" y1="202" x2="106" y2="202" stroke="#151412" strokeWidth="1.5" />
          <text x="66" y="196" textAnchor="middle" fontSize="8" fill="#57534E" fontFamily="monospace">0 ── 50m SCALE</text>
          <text x="380" y="202" textAnchor="middle" fontSize="10" fontWeight="700" fill="#151412" fontFamily="monospace">N ↑</text>
        </svg>

        <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1 font-medium">
            <Compass className="h-3.5 w-3.5 text-[#9a4d1f]" /> Vastu &amp; Dimensions Ready
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-muted)]">
            Illustrative Platform Preview
          </span>
        </div>
      </div>
    );
  }

  if (type === 'demand_heatmap') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#151412] p-5 text-[#F6F4EF]">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-mono uppercase tracking-wider text-[#D6D3CD]">
            Live Demand Heatmap • Pricing Signals
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
            <Flame className="h-3 w-3" /> Real-Time Telemetry
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          {[
            { code: 'SCO-05 (Corner Anchor)', views: '289 views • 7 EOIs', pct: 94, tone: 'bg-red-500', tag: 'Raise PLC +4%' },
            { code: 'SCO-01 (West Boulevard)', views: '265 views • 5 EOIs', pct: 86, tone: 'bg-orange-500', tag: 'Peak Interest' },
            { code: 'FNB-01 (Alfresco Deck)', views: '212 views • 4 EOIs', pct: 70, tone: 'bg-amber-500', tag: 'High Velocity' },
            { code: 'SCO-07 (Inner Atrium)', views: '79 views • 0 EOIs', pct: 28, tone: 'bg-blue-400', tag: 'Add CP Kicker' },
          ].map((row) => (
            <div key={row.code} className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-white">{row.code}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                  {row.tag}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${row.pct}%` }} />
                </div>
                <span className="font-mono text-[10px] text-[#D6D3CD]">{row.views}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-[#D6D3CD]">
          <span>WhatsApp CPs drive 46% of qualified EOIs</span>
          <span className="font-mono text-[10px] text-[#A8A29E]">Illustrative Platform Preview</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white p-5 text-[#151412]">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-mono uppercase tracking-wider text-[var(--ink-muted)]">
          Channel Partner Co-Branded Link
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
          <ShieldCheck className="h-3 w-3" /> 45-Day Lead Lock
        </span>
      </div>

      {/* Co-branded partner link bar */}
      <div className="mt-4 rounded-xl border border-[var(--border-hairline)] bg-[#FAF9F6] p-3.5">
        <p className="font-mono text-[11px] text-emerald-800">
          layoutpitch.com/pitch/solara-grove/p/sharma-realty
        </p>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-[#151412] p-3 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-xs font-bold">
              RS
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">Rajesh Sharma • Sharma Realty</p>
              <p className="truncate font-mono text-[10px] text-[#D6D3CD]">
                Verified RERA Partner • Direct Desk
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold">
            <MessageCircle className="h-3 w-3" /> WhatsApp
          </span>
        </div>
      </div>

      {/* First-touch attribution receipt */}
      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-emerald-950">First-Touch Gate Pass Issued</span>
          <span className="font-mono text-[11px] font-bold text-emerald-900">LP-BLR-8492</span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-emerald-900/85">
          Buyer contact &amp; site-visit QR automatically locked to Sharma Realty — zero walk-in
          credit disputes at the sales gallery.
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
        <span>Instant WhatsApp alert on repeat views</span>
        <span className="font-mono text-[10px] text-[var(--ink-muted)]">
          Illustrative Platform Preview
        </span>
      </div>
    </div>
  );
}

export function PlatformHeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[activeIndex];

  return (
    <section
      className="grid gap-10 lg:grid-cols-12 lg:items-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Left: Rotating Audience-First Platform Narrative */}
      <div className="lg:col-span-7 space-y-6">
        {/* Persona Selector Pills */}
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Platform audiences">
          {SLIDES.map((s, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[#151412] bg-[#151412] text-white'
                    : 'border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {s.personaTab}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume slide rotation' : 'Pause slide rotation'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>
        </div>

        {/* Active Slide Copy */}
        <div className="min-h-[210px] space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#9a4d1f]">
            {slide.eyebrow}
          </p>
          <h1 className="font-serif text-4xl leading-[1.06] tracking-tight text-[var(--ink-primary)] sm:text-5xl lg:text-6xl">
            {slide.headline}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
            {slide.subheadline}
          </p>
        </div>

        {/* Platform CTAs — Leading Promoters & Agencies to the Studio */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 rounded-full bg-[#151412] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2c2a27] transition"
          >
            <Sparkles className="h-4 w-4" />
            Launch Your Project in Studio
          </Link>
          <a
            href="#examples"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white px-5 py-3 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
          >
            Explore Early-to-Late Stage Samples
            <ArrowDownRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Right: Synced Interactive Platform Visual Preview */}
      <div className="lg:col-span-5 space-y-2.5">
        <div className="h-[320px]">
          <SlideVisual type={slide.visualType} />
        </div>
        <div className="flex items-center justify-between px-1 text-xs text-[var(--ink-secondary)]">
          <span>{slide.previewCaption}</span>
          <Link href={slide.ctaHref} className="font-semibold text-[var(--ink-primary)] underline underline-offset-4">
            Try live →
          </Link>
        </div>
      </div>
    </section>
  );
}
