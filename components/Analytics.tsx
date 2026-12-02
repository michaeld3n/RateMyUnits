'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { pageview } from '@/lib/analytics';

export default function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip initial mount — GoogleAnalytics.tsx already fires the first page_view
    // when the gtag script loads. We only need to fire on subsequent SPA navigations.
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (pathname) {
      const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '');
      // Delay so Next.js App Router has time to update document.title before we send the hit
      const timer = setTimeout(() => pageview(url), 300);
      return () => clearTimeout(timer);
    }
  }, [pathname, searchParams]);

  return null;
}
