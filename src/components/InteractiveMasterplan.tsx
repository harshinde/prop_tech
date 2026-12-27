'use client';

import React, { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Flame, SlidersHorizontal, Eye, Compass, Layers } from 'lucide-react';
import {
  ASSET_TYPE_META,
  formatInrCompact,
  type ProjectDTO,
  type UnitDTO,
  type UnitStatus,
} from '@/lib/types';

interface InteractiveMasterplanProps {
  project: ProjectDTO;
  units: UnitDTO[];
  mode?: 'buyer' | 'heatmap';
  selectedUnitId?: string | null;
  onSelectUnit: (unit: UnitDTO) => void;
}

const STATUS_STYLE: Record<
  UnitStatus,
  { fill: string; cadFill: string; stroke: string; label: string; dot: string }
> = {
  available: {
    fill: 'rgba(21, 128, 61, 0.34)',
    cadFill: 'rgba(21, 128, 61, 0.18)',
    stroke: '#16a34a',
    label: 'Available',
    dot: 'bg-emerald-600',
  },
  on_hold: {
    fill: 'rgba(180, 83, 9, 0.38)',
    cadFill: 'rgba(180, 83, 9, 0.22)',
    stroke: '#d97706',
    label: 'Fast Filling / Hold',
    dot: 'bg-amber-600',
  },
  sold: {
    fill: 'rgba(185, 28, 28, 0.42)',
    cadFill: 'rgba(185, 28, 28, 0.16)',
    stroke: '#dc2626',
    label: 'Sold / Leased',
    dot: 'bg-red-600',
  },
  upcoming: {
    fill: 'rgba(71, 85, 105, 0.40)',
    cadFill: 'rgba(71, 85, 105, 0.14)',
    stroke: '#64748b',
    label: 'Phase 2 Upcoming',
    dot: 'bg-slate-500',
  },
};

function getHeatColors(ratio: number) {
  if (ratio >= 0.78) return { fill: 'rgba(220, 38, 38, 0.58)', stroke: '#fef08a', tier: 'Peak Demand' };
  if (ratio >= 0.52) return { fill: 'rgba(234, 88, 12, 0.50)', stroke: '#fed7aa', tier: 'High Interest' };
  if (ratio >= 0.28) return { fill: 'rgba(217, 119, 6, 0.42)', stroke: '#fde68a', tier: 'Warm' };
  return { fill: 'rgba(37, 99, 235, 0.34)', stroke: '#bfdbfe', tier: 'Needs Attention' };
}

function getPolygonCentroid(points: [number, number][]): [number, number] {
  if (!points.length) return [500, 500];
  let x = 0;
  let y = 0;
  for (const [px, py] of points) {
    x += px;
    y += py;
  }
  return [x / points.length, y / points.length];
}

export function InteractiveMasterplan({
  project,
  units,
  mode = 'buyer',
  selectedUnitId,
  onSelectUnit,
}: InteractiveMasterplanProps) {
  const [zoom, setZoom] = useState(1);
  const [canvasStyle, setCanvasStyle] = useState<'cad' | 'aerial'>(
    project.masterplanMode === 'architectural_cad' && mode === 'buyer' ? 'cad' : 'aerial',
  );
  const [statusFilter, setStatusFilter] = useState<'all' | UnitStatus>('all');
  const [facingFilter, setFacingFilter] = useState<string>('all');
  const [specialOnly, setSpecialOnly] = useState(false);
  const [hoveredUnit, setHoveredUnit] = useState<UnitDTO | null>(null);

  const meta = ASSET_TYPE_META[project.assetType];

  const facings = useMemo(() => {
    const set = new Set<string>();
    for (const u of units) set.add(u.facing);
    return Array.from(set);
  }, [units]);

  const maxDemand = useMemo(
    () => Math.max(1, ...units.map((u) => u.demandScore)),
    [units],
  );

  const filteredIds = useMemo(() => {
    const matching = new Set<string>();
    for (const u of units) {
      if (statusFilter !== 'all' && u.status !== statusFilter) continue;
      if (facingFilter !== 'all' && u.facing !== facingFilter) continue;
      if (specialOnly) {
        if (project.assetType === 'plotted_estate' && !u.attributes.cornerPlot && !u.attributes.parkFacing) {
          continue;
        }
        if (project.assetType === 'commercial_sco' && !u.attributes.cornerPlot && !u.category.includes('F&B')) {
          continue;
        }
        if (project.assetType === 'industrial_park' && !u.attributes.fm2Flooring) {
          continue;
        }
      }
      matching.add(u.id);
    }
    return matching;
  }, [units, statusFilter, facingFilter, specialOnly, project.assetType]);

  const specialFilterLabel =
    project.assetType === 'plotted_estate'
      ? 'Corner / Park Facing'
      : project.assetType === 'commercial_sco'
        ? 'Corner Anchor & F&B'
        : 'FM2 Super-Flat Floor';

  const statusCounts = useMemo(() => {
    const counts: Record<UnitStatus, number> = {
      available: 0,
      on_hold: 0,
      sold: 0,
      upcoming: 0,
    };
    for (const u of units) counts[u.status]++;
    return counts;
  }, [units]);

  const isCadView = canvasStyle === 'cad' && mode === 'buyer';

  return (
    <div className="space-y-4">
      {/* Filter, View-Mode & Zoom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-white p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold text-[var(--ink-muted)]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter {meta.unitPlural}:
          </span>
          {(['all', 'available', 'on_hold', 'sold', 'upcoming'] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-[#151412] bg-[#151412] text-white'
                    : 'border-[var(--border-hairline)] bg-[#FAF9F6] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {st !== 'all' && <span className={`h-2 w-2 rounded-full ${STATUS_STYLE[st].dot}`} />}
                {st === 'all' ? `All (${units.length})` : `${STATUS_STYLE[st].label} (${statusCounts[st]})`}
              </button>
            );
          })}

          <select
            aria-label="Filter by orientation or facing"
            value={facingFilter}
            onChange={(e) => setFacingFilter(e.target.value)}
            className="rounded-full border border-[var(--border-hairline)] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-[var(--ink-primary)]"
          >
            <option value="all">All Orientations</option>
            {facings.map((f) => (
              <option key={f} value={f}>
                {f} Facing
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSpecialOnly((v) => !v)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              specialOnly
                ? 'border-[#9a4d1f] bg-[#9a4d1f] text-white'
                : 'border-[var(--border-hairline)] bg-[#FAF9F6] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {specialFilterLabel}
          </button>
        </div>

        {/* CAD vs Aerial Switcher + Zoom Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'buyer' && (
            <div className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[#FAF9F6] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setCanvasStyle('cad')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                  isCadView ? 'bg-[#151412] text-white' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Compass className="h-3 w-3" /> CAD Plan
              </button>
              <button
                type="button"
                onClick={() => setCanvasStyle('aerial')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                  !isCadView ? 'bg-[#151412] text-white' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Layers className="h-3 w-3" /> {project.isDemo ? 'Illustrative Aerial' : 'Aerial View'}
              </button>
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Zoom out masterplan"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-white hover:bg-[var(--bg-subtle)]"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="w-11 text-center font-mono text-xs text-[var(--ink-secondary)]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in masterplan"
              onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-white hover:bg-[var(--bg-subtle)]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Reset zoom"
              onClick={() => setZoom(1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-white hover:bg-[var(--bg-subtle)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Masterplan Viewport (Vector CAD Site Plan OR Aerial Photo) */}
      <div
        className={`relative overflow-auto rounded-2xl border border-[var(--border-hairline)] shadow-sm ${
          isCadView ? 'bg-[#FAF8F3]' : 'bg-[#141413]'
        }`}
      >
        <div
          className="relative aspect-[16/9] min-w-[640px] origin-top-left transition-transform duration-200"
          style={{ width: `${zoom * 100}%` }}
        >
          {!isCadView && (
            <img
              src={project.masterplanImageUrl}
              alt={`${project.name} ${project.isDemo ? 'illustrative concept' : 'aerial'} masterplan`}
              className="h-full w-full object-cover select-none"
              draggable={false}
            />
          )}

          {/* Interactive SVG Polygon Layer mapped 0..1000 x 0..1000 */}
          <svg
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label={`Clickable ${meta.unitPlural} overlay for ${project.name}`}
          >
            {/* Architectural CAD Drafting Base Layer (when in CAD Plan mode) */}
            {isCadView && (
              <g>
                <rect x="0" y="0" width="1000" height="1000" fill="#FAF8F3" />
                {/* Site Perimeter & Setback Lines */}
                <polygon
                  points="20,540 430,290 990,590 480,980"
                  fill="#F2EEE4"
                  stroke="#151412"
                  strokeOpacity="0.28"
                  strokeWidth="2.5"
                  strokeDasharray="10 6"
                />
                {/* Main Internal Avenues & Amenity Footprint */}
                <path
                  d="M 455 960 L 960 610 M 455 960 L 40 600"
                  stroke="#151412"
                  strokeOpacity="0.12"
                  strokeWidth="36"
                  strokeLinecap="round"
                />
                <ellipse
                  cx="515"
                  cy="600"
                  rx="145"
                  ry="95"
                  fill="rgba(15, 106, 98, 0.10)"
                  stroke="#0f6a62"
                  strokeWidth="2"
                  strokeDasharray="8 6"
                />
                <text
                  x="515"
                  y="595"
                  textAnchor="middle"
                  fill="#0f6a62"
                  fontSize="18"
                  fontWeight="700"
                  fontFamily="var(--font-mono), monospace"
                >
                  CENTRAL PARK &amp; CLUBHOUSE
                </text>
                <text
                  x="515"
                  y="625"
                  textAnchor="middle"
                  fill="#57534E"
                  fontSize="14"
                  fontFamily="var(--font-mono), monospace"
                >
                  SANCTIONED LAYOUT SCHEMATIC • {project.totalAreaLabel.toUpperCase()}
                </text>
                {/* Drafting Title Block & North Arrow */}
                <g transform="translate(40, 60)">
                  <rect
                    x="0"
                    y="0"
                    width="340"
                    height="92"
                    rx="8"
                    fill="#ffffff"
                    stroke="#151412"
                    strokeOpacity="0.18"
                    strokeWidth="1.5"
                  />
                  <text x="18" y="32" fill="#151412" fontSize="18" fontWeight="700" fontFamily="var(--font-mono), monospace">
                    {project.name.toUpperCase()} — CAD LAYOUT
                  </text>
                  <text x="18" y="58" fill="#57534E" fontSize="13" fontFamily="var(--font-mono), monospace">
                    RERA: {project.reraNumber}
                  </text>
                  <text x="18" y="80" fill="#9a4d1f" fontSize="12" fontWeight="600" fontFamily="var(--font-mono), monospace">
                    EARLY-STAGE ARCHITECTURAL SITE PLAN VIEW
                  </text>
                </g>
                <g transform="translate(915, 90)">
                  <circle cx="0" cy="0" r="34" fill="#ffffff" stroke="#151412" strokeOpacity="0.2" strokeWidth="1.5" />
                  <text x="0" y="6" textAnchor="middle" fill="#151412" fontSize="18" fontWeight="700" fontFamily="var(--font-mono), monospace">
                    N ↑
                  </text>
                </g>
              </g>
            )}

            {units.map((unit) => {
              const matches = filteredIds.has(unit.id);
              const isHovered = hoveredUnit?.id === unit.id;
              const isSelected = selectedUnitId === unit.id;
              const [cx, cy] = getPolygonCentroid(unit.polygonPoints);
              const pts = unit.polygonPoints.map(([x, y]) => `${x},${y}`).join(' ');

              const heatRatio = unit.demandScore / maxDemand;
              const heat = getHeatColors(heatRatio);
              const statusStyle = STATUS_STYLE[unit.status];

              const fill =
                mode === 'heatmap'
                  ? heat.fill
                  : !matches
                    ? isCadView
                      ? 'rgba(21, 20, 18, 0.06)'
                      : 'rgba(20, 20, 19, 0.45)'
                    : isHovered || isSelected
                      ? statusStyle.fill.replace(/0\.\d+\)/, '0.68)')
                      : isCadView
                        ? statusStyle.cadFill
                        : statusStyle.fill;

              const stroke =
                mode === 'heatmap'
                  ? heat.stroke
                  : isSelected || isHovered
                    ? isCadView
                      ? '#151412'
                      : '#ffffff'
                    : matches
                      ? statusStyle.stroke
                      : isCadView
                        ? 'rgba(21,20,18,0.2)'
                        : 'rgba(255,255,255,0.2)';

              return (
                <g
                  key={unit.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${unit.label}, ${unit.areaValue} ${unit.areaUnit}, ${statusStyle.label}`}
                  onClick={() => onSelectUnit(unit)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectUnit(unit);
                    }
                  }}
                  onMouseEnter={() => setHoveredUnit(unit)}
                  onMouseLeave={() => setHoveredUnit((cur) => (cur?.id === unit.id ? null : cur))}
                  className="cursor-pointer outline-none"
                >
                  <polygon
                    points={pts}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isHovered || isSelected ? 4 : 2.2}
                    className="transition-all duration-150"
                  />
                  {/* Unit Code Pill */}
                  <g transform={`translate(${cx}, ${cy})`}>
                    <rect
                      x={-36}
                      y={-15}
                      width={72}
                      height={30}
                      rx={8}
                      fill={isHovered || isSelected ? '#151412' : isCadView ? '#ffffff' : 'rgba(21,20,18,0.82)'}
                      stroke={isHovered || isSelected ? '#151412' : isCadView ? '#151412' : 'rgba(255,255,255,0.35)'}
                      strokeOpacity={isCadView && !isHovered && !isSelected ? 0.35 : 1}
                      strokeWidth={1.5}
                    />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      fill={isHovered || isSelected || !isCadView ? '#ffffff' : '#151412'}
                      fontSize="15"
                      fontWeight="700"
                      fontFamily="var(--font-mono), monospace"
                    >
                      {unit.code}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Floating Live Hover Inspection Card */}
        {hoveredUnit && (
          <div className="pointer-events-none absolute bottom-4 left-4 z-20 max-w-xs rounded-xl border border-white/20 bg-[#151412]/92 p-3.5 text-white shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs font-bold tracking-wide text-amber-300">
                {hoveredUnit.code}
              </span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium">
                {mode === 'heatmap'
                  ? getHeatColors(hoveredUnit.demandScore / maxDemand).tier
                  : STATUS_STYLE[hoveredUnit.status].label}
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold">{hoveredUnit.label}</p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#D6D3CD]">
              <span>
                {hoveredUnit.areaValue.toLocaleString('en-IN')} {hoveredUnit.areaUnit}
              </span>
              <span>• {hoveredUnit.facing}</span>
              <span>
                •{' '}
                {project.visibilityMode === 'full_transparent' || mode === 'heatmap'
                  ? formatInrCompact(hoveredUnit.priceInr)
                  : 'Cost Sheet on Request'}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3 border-t border-white/10 pt-2 font-mono text-[11px] text-[#E7E5E4]">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3 w-3 text-emerald-400" /> {hoveredUnit.viewsCount} views
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3 w-3 text-amber-400" /> {hoveredUnit.eoiCount} EOIs
              </span>
            </div>
          </div>
        )}

        {/* Explicit Asset Provenance & Mode Badge */}
        <div className="pointer-events-none absolute right-4 bottom-4 z-10 rounded-full bg-[#151412]/85 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm">
          {mode === 'heatmap'
            ? 'Demand Heatmap: Red = Peak Interest • Blue = Needs Attention'
            : isCadView
              ? 'Vector Architectural CAD Layout • Click any unit to inspect'
              : project.isDemo
                ? 'Illustrative Concept Visual Only • Demo Showcase'
                : project.mediaProvenance}
        </div>
      </div>

      {/* Quick Mobile-Friendly Unit Strip */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {units
          .filter((u) => filteredIds.has(u.id))
          .slice(0, 8)
          .map((unit) => {
            const st = STATUS_STYLE[unit.status];
            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => onSelectUnit(unit)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                  selectedUnitId === unit.id
                    ? 'border-[#151412] bg-[#F6F4EF] shadow-xs'
                    : 'border-[var(--border-hairline)] bg-white hover:border-[#151412]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--ink-primary)]">
                    {unit.code}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                    <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                    {st.label}
                  </span>
                </div>
                <p className="mt-1.5 truncate text-sm font-semibold text-[var(--ink-primary)]">
                  {unit.category}
                </p>
                <div className="mt-2 flex items-baseline justify-between text-xs text-[var(--ink-secondary)]">
                  <span>
                    {unit.areaValue.toLocaleString('en-IN')} {unit.areaUnit} • {unit.facing}
                  </span>
                  <span className="font-mono font-semibold text-[var(--ink-primary)]">
                    {project.visibilityMode === 'full_transparent' || mode === 'heatmap'
                      ? formatInrCompact(unit.priceInr)
                      : 'Unlock'}
                  </span>
                </div>
              </button>
            );
          })}
      </div>
    </div>
  );
}
