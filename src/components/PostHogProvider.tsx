'use client';

import React, { Suspense, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { captureEvent, initPostHog, posthog } from '@/lib/analytics';
import { useAuth } from './AuthProvider';

function PostHogPageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname) return;
    if (!initPostHog()) return;

    const query = searchParams?.toString();
    const url = `${window.location.origin}${pathname}${query ? `?${query}` : ''}`;
    posthog.capture('$pageview', { $current_url: url });

    if (pathname.startsWith('/corridors/') && pathname.length > '/corridors/'.length) {
      const corridorSlug = pathname.replace('/corridors/', '').split('/')[0];
      captureEvent('corridor_brief_viewed', { corridor_slug: corridorSlug });
    }
  }, [pathname, searchParams]);

  return null;
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  useEffect(() => {
    initPostHog();
  }, []);

  useEffect(() => {
    if (!initPostHog()) return;
    if (user) {
      posthog.identify(user.uid, {
        email: user.email ?? undefined,
        name: user.displayName ?? undefined,
      });
    } else {
      posthog.reset();
    }
  }, [user]);

  return (
    <>
      <Suspense fallback={null}>
        <PostHogPageViewTracker />
      </Suspense>
      {children}
    </>
  );
}
