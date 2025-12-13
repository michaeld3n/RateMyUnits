'use client';

import Script from 'next/script';

export default function GoogleAdSense() {
  // Hardcoded ID for immediate deployment
  const ADSENSE_ID = 'ca-pub-5441503750649492';

  if (!ADSENSE_ID) return null;

  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
