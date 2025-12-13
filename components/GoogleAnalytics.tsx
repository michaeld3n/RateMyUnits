'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { pageview } from '@/lib/analytics';

export default function GoogleAnalytics() {
  const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const [consent, setConsent] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if user has given consent
    const cookieConsent = localStorage.getItem('cookieConsent');
    setConsent(cookieConsent === 'accepted');

    // Listen for consent changes
    const handleConsentChange = () => {
      const updatedConsent = localStorage.getItem('cookieConsent');
      setConsent(updatedConsent === 'accepted');
    };

    window.addEventListener('storage', handleConsentChange);
    return () => window.removeEventListener('storage', handleConsentChange);
  }, []);

  useEffect(() => {
    // Track initial page view only if consent given
    if (GA_MEASUREMENT_ID && consent) {
      pageview(window.location.pathname + window.location.search);
    }
  }, [GA_MEASUREMENT_ID, consent]);

  // Only load analytics if user has consented
  if (!GA_MEASUREMENT_ID || consent !== true) {
    return null;
  }

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}', {
              page_path: window.location.pathname,
            });
          `,
        }}
      />
    </>
  );
}
