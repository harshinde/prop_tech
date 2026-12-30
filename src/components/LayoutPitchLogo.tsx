import React from 'react';

interface LayoutPitchMarkProps {
  className?: string;
  theme?: 'light' | 'dark';
}

/**
 * 3x3 Living Grid architectural emblem:
 * Charcoal/chalk blueprint plot grid with one active forest-emerald corner parcel.
 */
export function LayoutPitchMark({ className = 'h-8 w-8', theme = 'light' }: LayoutPitchMarkProps) {
  const stroke = theme === 'dark' ? '#F6F4EF' : '#151412';
  const fill = theme === 'dark' ? '#16A34A' : '#15803D';

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Highlighted live corner plot */}
      <rect x="20.67" y="20.67" width="8.33" height="8.33" fill={fill} />
      {/* Internal 3x3 parcel grid lines */}
      <line x1="11.67" y1="3" x2="11.67" y2="29" stroke={stroke} strokeWidth="1.75" />
      <line x1="20.33" y1="3" x2="20.33" y2="29" stroke={stroke} strokeWidth="1.75" />
      <line x1="3" y1="11.67" x2="29" y2="11.67" stroke={stroke} strokeWidth="1.75" />
      <line x1="3" y1="20.33" x2="29" y2="20.33" stroke={stroke} strokeWidth="1.75" />
      {/* Outer sanctioned site boundary */}
      <rect x="3" y="3" width="26" height="26" rx="1.5" stroke={stroke} strokeWidth="2" />
    </svg>
  );
}

interface LayoutPitchLogoProps {
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md';
  subtitle?: string;
  className?: string;
}

export function LayoutPitchLogo({
  theme = 'light',
  size = 'md',
  subtitle,
  className = '',
}: LayoutPitchLogoProps) {
  const markSize = size === 'sm' ? 'h-6 w-6' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-lg' : 'text-[22px]';
  const primaryColor = theme === 'dark' ? 'text-[#F6F4EF]' : 'text-[#151412]';
  const accentColor = theme === 'dark' ? 'text-[#22C55E]' : 'text-[#15803D]';
  const subColor = theme === 'dark' ? 'text-[#A8A29E]' : 'text-[var(--ink-muted)]';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <LayoutPitchMark className={`${markSize} shrink-0`} theme={theme} />
      <div className="flex items-baseline gap-2.5">
        <span className={`font-sans ${textSize} leading-none tracking-[-0.03em]`}>
          <span className={`font-bold ${primaryColor}`}>Layout</span>
          <span className={`font-medium ${accentColor}`}>Pitch</span>
        </span>
        {subtitle && (
          <span
            className={`hidden border-l border-[var(--border-hairline)] pl-2.5 text-xs font-medium sm:inline ${subColor}`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
