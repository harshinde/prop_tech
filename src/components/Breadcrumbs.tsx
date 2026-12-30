'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export function Breadcrumbs({
  items,
  rightSlot,
}: {
  items: BreadcrumbItem[];
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-muted)]"
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <React.Fragment key={`${item.label}-${idx}`}>
              {idx > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]/60"
                  aria-hidden="true"
                />
              )}
              {isLast ? (
                <span className="font-semibold text-[var(--ink-primary)]" aria-current="page">
                  {item.label}
                </span>
              ) : item.href ? (
                <Link
                  href={item.href}
                  className="transition hover:text-[var(--ink-primary)] hover:underline underline-offset-4"
                >
                  {item.label}
                </Link>
              ) : item.onClick ? (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="transition hover:text-[var(--ink-primary)] hover:underline underline-offset-4"
                >
                  {item.label}
                </button>
              ) : (
                <span>{item.label}</span>
              )}
            </React.Fragment>
          );
        })}
      </nav>
      {rightSlot && <div className="flex items-center gap-2">{rightSlot}</div>}
    </div>
  );
}
