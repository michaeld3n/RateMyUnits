"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Links into sign-in and form pages must never trigger a full-screen vignette ad:
// a student clicking "Sign in" or "Write a review" should go straight there.
// Google honours data-google-vignette="false" on links.
const NO_VIGNETTE = /^\/(account|contact)(\/|\?|#|$)|\/(review|resources\/submit)(\?|#|$)/;
// Pages where no ads (overlay or in-page) should load when visited directly.
const NO_ADS = /^\/account(\/|$)/;

function guardLinks(root: ParentNode) {
  root.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
    const href = a.getAttribute("href") || "";
    if (href.startsWith("/") && NO_VIGNETTE.test(href)) a.setAttribute("data-google-vignette", "false");
  });
}

// AdSense (Auto ads overlays + manual units) loads on every page except account pages.
export default function AdSenseScript() {
  const pathname = usePathname();
  useEffect(() => {
    guardLinks(document);
    let frame = 0;
    const observer = new MutationObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        guardLinks(document);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  if (NO_ADS.test(pathname)) return null;
  return (
    <Script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5441503750649492"
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
