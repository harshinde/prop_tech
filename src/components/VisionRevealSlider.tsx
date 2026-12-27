'use client';

import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface VisionRevealSliderProps {
  beforeUrl: string;
  afterUrl: string;
  projectName: string;
  beforeLabel?: string;
  afterLabel?: string;
  isDemo?: boolean;
  provenanceLabel?: string;
  onInteract?: () => void;
}

export function VisionRevealSlider({
  beforeUrl,
  afterUrl,
  projectName,
  beforeLabel = 'Current Site Survey',
  afterLabel = 'Completed Vision',
  isDemo = false,
  provenanceLabel,
  onInteract,
}: VisionRevealSliderProps) {
  const [position, setPosition] = useState(56);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const trackedRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
    if (!trackedRef.current && onInteract) {
      trackedRef.current = true;
      onInteract();
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#141413] select-none touch-none shadow-sm cursor-ew-resize"
        onPointerDown={(e) => {
          draggingRef.current = true;
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        {/* Completed Vision (Base Layer) */}
        <img
          src={afterUrl}
          alt={`${projectName} — ${afterLabel}`}
          className="h-full w-full object-cover pointer-events-none"
          draggable={false}
        />

        {/* Current Site (Clipped Layer) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeUrl}
            alt={`${projectName} — ${beforeLabel}`}
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>

        {/* Corner Labels */}
        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#151412]/80 px-3 py-1 text-xs font-medium tracking-wide text-[#F6F4EF] backdrop-blur-sm">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-[#151412]/80 px-3 py-1 text-xs font-medium tracking-wide text-[#F6F4EF] backdrop-blur-sm">
          {afterLabel}
        </span>

        {/* Explicit Visual Provenance / Illustrative Notice */}
        {(isDemo || provenanceLabel) && (
          <span className="pointer-events-none absolute bottom-3.5 right-3.5 rounded-full border border-white/20 bg-[#151412]/82 px-3 py-1 font-mono text-[10px] tracking-wide text-[#F6F4EF] backdrop-blur-sm">
            {isDemo
              ? 'For Illustrative Purposes Only • Sample Showcase Visual'
              : provenanceLabel}
          </span>
        )}

        {/* Divider Line & Handle */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.45)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-[#151412]/90 text-white shadow-lg backdrop-blur-md">
            <MoveHorizontal className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Accessible keyboard slider + quick toggle buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-secondary)]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPosition(92)}
            className="rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1 font-medium hover:bg-[var(--bg-subtle)] transition"
          >
            Current Site
          </button>
          <button
            type="button"
            onClick={() => setPosition(50)}
            className="rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1 font-medium hover:bg-[var(--bg-subtle)] transition"
          >
            50 / 50 Split
          </button>
          <button
            type="button"
            onClick={() => setPosition(8)}
            className="rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1 font-medium hover:bg-[var(--bg-subtle)] transition"
          >
            Completed Vision
          </button>
        </div>
        <label className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Swipe Reveal
          </span>
          <input
            type="range"
            min={4}
            max={96}
            value={Math.round(position)}
            aria-label="Compare current site survey and completed architectural vision"
            onChange={(e) => setPosition(Number(e.target.value))}
            className="w-28 accent-[#151412]"
          />
        </label>
      </div>
    </div>
  );
}
