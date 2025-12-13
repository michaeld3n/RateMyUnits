'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function SimpleAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    // Track page view
    const trackPageView = async () => {
      try {
        await fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageUrl: pathname,
            pageTitle: document.title,
            referrer: document.referrer || null,
            userAgent: navigator.userAgent,
          }),
        });
      } catch (error) {
        // Silently fail - don't disrupt user experience
        console.error('Analytics tracking failed:', error);
      }
    };

    trackPageView();
  }, [pathname]); // Track on route change

  return null; // This component doesn't render anything
}
