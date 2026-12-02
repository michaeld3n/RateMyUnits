"use client";
import Script from "next/script";

// AdSense loads on every page, including the home page, so overlay formats
// (anchor + vignette) can run there. Which formats appear where is controlled in
// AdSense: Ads → By site → Auto ads, and Ads → Page exclusions
// (ratemyunits.com/ excluded for "in-page ads" only). Manual placements use <AdUnit>.
export default function AdSenseScript() {
  return (
    <Script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5441503750649492"
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
