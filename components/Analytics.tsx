'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { pageview } from '@/lib/analytics';

export default function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (pathname) {
      const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '');
      // Delay so Next.js App Router has time to update document.title before we send the hit
      const timer = setTimeout(() => pageview(url), 150);
      return () => clearTimeout(timer);
    }
  }, [pathname, searchParams]);

  return null;
}
