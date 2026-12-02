"use client";

import ScoreStars from "./nightdesk/ScoreStars";
import Link from "next/link";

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
    ["Student experience", studentExperienceRating],
  ] as const;
  return (
    <Link
      className="nd-unit-card"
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
        {reviewCount} {reviewCount === 1 ? "review" : "reviews"} ·{" "}
        {resourceCount} {resourceCount === 1 ? "resource" : "resources"}
      </div>
    </Link>
  );
}
