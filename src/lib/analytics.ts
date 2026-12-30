'use client';

import posthog from 'posthog-js';

let initialized = false;

export function initPostHog(): boolean {
  if (initialized || typeof window === 'undefined') return initialized;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return false;

  posthog.init(key, {
    api_host: '/ingest',
    ui_host: 'https://us.posthog.com',
    capture_pageview: false,
    capture_pageleave: true,
    person_profiles: 'identified_only',
    session_recording: {
      maskAllInputs: true,
    },
  });

  initialized = true;
  return true;
}

export function captureEvent(event: string, properties?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  if (!initialized && !initPostHog()) return;
  try {
    posthog.capture(event, properties);
  } catch {
    // Non-blocking analytics
  }
}

export { posthog };
