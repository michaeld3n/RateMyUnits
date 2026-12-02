"use client";
import { useEffect, useState } from "react";
import AdUnit from "@/components/AdUnit";
import { AD_SLOTS } from "@/lib/ads";

// Vertical ads in the empty gutters either side of the 1024px unit-page column.
// Only mounted on screens ≥1600px, where each gutter fits a 160px ad, so no ad is
// ever requested into a hidden container. The rails sit inside <main>, so they
// stick while scrolling and stop above the footer.
const WIDE = "(min-width: 1600px)";

export default function AdRails() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = matchMedia(WIDE);
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  if (!wide) return null;
  return (
    <>
      {(["left", "right"] as const).map((side) => (
        <aside key={side} className={`ad-rail ad-rail-${side}`} aria-label="Advertisement">
          <div className="ad-rail-inner">
            <AdUnit slot={AD_SLOTS.displayVertical} format="vertical" responsive={false} minHeight={600} />
          </div>
        </aside>
      ))}
    </>
  );
}
