'use client';

import React from 'react';
import { LogIn, LogOut, Bookmark, ExternalLink } from 'lucide-react';
import { useAuth } from './AuthProvider';

export function AuthButton() {
  const { user, loading, authMessage, standaloneUrl, savedUnits, signIn, signOut } = useAuth();

  if (loading) {
    return (
      <span className="inline-flex h-8 w-24 animate-pulse rounded-full bg-[var(--bg-subtle)]" />
    );
  }

  return (
    <div className="relative flex items-center gap-2">
      {user ? (
        <>
          {savedUnits.length > 0 && (
            <span
              title="Your saved shortlist units"
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-900"
            >
              <Bookmark className="h-3 w-3 fill-amber-600 text-amber-600" />
              {savedUnits.length}
            </span>
          )}
          <span className="hidden md:inline-block max-w-[140px] truncate text-xs font-medium text-[var(--ink-secondary)]">
            {user.displayName || user.email}
          </span>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={signIn}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition"
        >
          <LogIn className="h-3.5 w-3.5" />
          Sign in with Google
        </button>
      )}

      {authMessage && (
        <div
          role="alert"
          className="absolute right-0 top-11 z-50 w-72 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 shadow-lg"
        >
          <p>{authMessage}</p>
          {standaloneUrl && (
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-semibold underline"
            >
              Open in Browser to Sign In <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
