"use client";

import ScoreStars from "./nightdesk/ScoreStars";
import Link from "next/link";
import { ArrowRight, FileText, MessageSquare } from "lucide-react";
import UnitCardSave from "./nightdesk/UnitCardSave";

interface UnitCardProps {
  unit: {
    id: string;
    code: string;
    displayCode?: string;
    name: string;
    faculty: string;
    majors?: string[];
  };
  universitySlug: string;
  reviewCount: number;
  averageRating: number;
  academicsRating?: number;
  studentExperienceRating?: number;
  resourceCount?: number;
}

export default function UnitCard({
  unit,
  universitySlug,
  reviewCount,
  averageRating,
  academicsRating = 0,
  studentExperienceRating = 0,
  resourceCount = 0,
}: UnitCardProps) {
  const metrics = [
    ["Overall", averageRating],
    ["Academics", academicsRating],
    ["Experience", studentExperienceRating],
  ] as const;
  // Same hue scale as ScoreStars (red → green over the ten-point score).
  const hue = Math.min(10, Math.max(0, averageRating * 2)) * 12;
  // The save corner sits beside the link (a button can't live inside a link).
  return (
    <div className="nd-unit-slot">
      <Link
        className={"nd-unit-card" + (reviewCount ? " is-rated" : "")}
        style={reviewCount ? ({ "--unit-hue": `hsl(${hue} 75% 53%)` } as React.CSSProperties) : undefined}
        href={`/university/${universitySlug}/unit/${unit.id}`}
      >
        <div className="nd-unit-title">
          <span>{unit.displayCode || unit.code}</span>
          <small>{unit.faculty}</small>
        </div>
        <h3>{unit.name}</h3>
        <p>{unit.majors?.join(" · ")}</p>
        <dl>
          {metrics.map(([label, rating]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {reviewCount ? (
                  <ScoreStars rating={rating} showStars={label === "Overall"} />
                ) : (
                  "—"
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div className="nd-unit-counts">
          <span>
            <MessageSquare aria-hidden="true" size={13} />
            {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
          </span>
          <span>
            <FileText aria-hidden="true" size={13} />
            {resourceCount} {resourceCount === 1 ? "resource" : "resources"}
          </span>
          <ArrowRight className="nd-unit-go" aria-hidden="true" size={15} />
        </div>
      </Link>
      <UnitCardSave campus={universitySlug} code={unit.code} label={unit.displayCode || unit.code} />
    </div>
  );
}
