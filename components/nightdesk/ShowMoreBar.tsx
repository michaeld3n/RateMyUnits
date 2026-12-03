"use client";
import { useRef } from "react";
import { ChevronDown, ChevronUp, ListPlus } from "lucide-react";

/** Themed "show more" control for unit grids: a progress meter plus more / all / less. */
export default function ShowMoreBar({
  shown,
  total,
  step = 6,
  min = 6,
  onChange,
  noun = "units",
}: {
  shown: number;
  total: number;
  step?: number;
  min?: number;
  onChange: (count: number) => void;
  noun?: string;
}) {
  const bar = useRef<HTMLDivElement>(null);
  if (total <= min) return null;
  const left = total - shown;
  return (
    <div className="more-bar" ref={bar}>
      <div
        className="more-bar-meter"
        role="progressbar"
        aria-label={`${noun} shown`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={shown}
      >
        <span style={{ width: `${Math.min(100, (shown / total) * 100)}%` }} />
      </div>
      <p className="more-bar-count">
        Showing <strong>{shown}</strong> of {total} {noun}
      </p>
      <div className="more-bar-actions">
        {left > 0 && (
          <button type="button" className="more-bar-btn is-main" onClick={() => onChange(shown + step)}>
            <ChevronDown size={16} aria-hidden="true" /> Show {Math.min(step, left)} more
          </button>
        )}
        {left > step && (
          <button type="button" className="more-bar-btn" onClick={() => onChange(total)}>
            <ListPlus size={16} aria-hidden="true" /> Show all {total}
          </button>
        )}
        {shown > min && (
          <button type="button" className="more-bar-btn" onClick={() => {
              // Collapse back to the first few and return to the top of the list.
              onChange(min);
              const section = bar.current?.closest("section");
              // Wait for the shorter list to render before scrolling to its heading.
              setTimeout(() => section?.scrollIntoView({ block: "start" }), 60);
            }}>
            <ChevronUp size={16} aria-hidden="true" /> Show less
          </button>
        )}
      </div>
    </div>
  );
}
