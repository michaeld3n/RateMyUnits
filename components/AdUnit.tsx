'use client';

/**
 * AdUnit — Explicit (manual) Google AdSense ad placement with adblock detection.
 *
 * Usage:
 *   <AdUnit slot="1234567890" />
 *
 * If the user has an ad blocker the entire component renders nothing — no
 * empty white boxes, no broken layouts.
 *
 * HOW TO GET YOUR SLOT ID:
 *   AdSense dashboard → Ads → By ad unit → Create ad unit → Display ads
 *   Copy the numeric ID (e.g. "1234567890") and pass it as the `slot` prop.
 */

import { useEffect, useRef, useState } from 'react';

const PUBLISHER_ID = 'ca-pub-5441503750649492';

declare global {
  interface Window {
    adsbygoogle: Record<string, unknown>[];
  }
}

interface AdUnitProps {
  /** Ad unit slot ID from your AdSense dashboard */
  slot: string;
  /** AdSense format. Defaults to "auto" (responsive) */
  format?: 'auto' | 'rectangle' | 'horizontal' | 'vertical' | 'autorelaxed';
  /** Enable full-width responsive scaling. Defaults to true */
  responsive?: boolean;
  /** Extra classes on the wrapper */
  className?: string;
  /** Reserved height while the ad loads (px). */
  minHeight?: number;
}

export default function AdUnit({
  slot,
  format = 'auto',
  responsive = true,
  className = '',
  minHeight = 90,
}: AdUnitProps) {
  const pushed = useRef(false);
  const [adBlocked, setAdBlocked] = useState(false);

  // Adblock detection: insert a hidden "bait" element with class names that
  // most adblock filter lists target. If it has zero height after a tick,
  // an ad blocker removed or collapsed it.
  useEffect(() => {
    const bait = document.createElement('div');
    bait.className = 'pub_300x250 pub_300x250m pub_728x90 text-ad textAd text_ad text_ads text-ads ad-unit ad-zone ad-space adsbox';
    bait.style.cssText = 'height:1px;width:1px;position:absolute;opacity:0;pointer-events:none;';
    document.body.appendChild(bait);

    const timer = setTimeout(() => {
      if (!bait.offsetHeight) {
        setAdBlocked(true);
      }
      document.body.removeChild(bait);
    }, 200);

    return () => {
      clearTimeout(timer);
      if (document.body.contains(bait)) document.body.removeChild(bait);
    };
  }, []);

  // Push the ad unit on mount (once per mount).
  // Deferred via requestAnimationFrame so the browser has finished layout
  // and the <ins> element has a non-zero width before AdSense reads it.
  useEffect(() => {
    if (adBlocked || pushed.current) return;
    pushed.current = true;

    const raf = requestAnimationFrame(() => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // Safe to ignore — script may not be ready yet.
      }
    });

    return () => {
      cancelAnimationFrame(raf);
      pushed.current = false;
    };
  }, [adBlocked]);

  // Render nothing if adblocked — no empty boxes.
  if (adBlocked) return null;

  return (
    <div className={`ad-slot overflow-hidden text-center w-full ${className}`} aria-label="Advertisement">
      <ins
        className="adsbygoogle"
        style={{ display: 'block', width: '100%', minHeight: `${minHeight}px` }}
        data-ad-client={PUBLISHER_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        {...(format === 'autorelaxed' ? {} : { 'data-full-width-responsive': responsive ? 'true' : 'false' })}
      />
    </div>
  );
}
