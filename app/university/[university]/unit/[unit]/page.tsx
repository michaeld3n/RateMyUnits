import { notFound } from "next/navigation";
import { getUnitBySlugSync, allUniversities, degreeSlugFor } from "@/lib/units-data";
import { getRecentReviews, getReviewStats } from "@/lib/supabase";
import UnitPageClient from "./UnitPageClient";

// No pages are prebuilt at deploy time, but each one is cached after its first visit
// (without this, Next.js renders the route again for every request).
export function generateStaticParams() {
  return [];
}

// Server-rendered so search engines see the unit's ratings and reviews in the HTML.
// Data is refreshed at most once a minute; unknown units return a real 404.
export const revalidate = 60;

export default async function UnitPage({
  params,
}: {
  params: Promise<{ university: string; unit: string }>;
}) {
  const { university, unit: unitSlug } = await params;
  const unit = getUnitBySlugSync(university, unitSlug);
  if (!unit) notFound();

  const [stats, reviews] = await Promise.all([
    getReviewStats(unit.code, university),
    getRecentReviews(unit.code, university, 10),
  ]);

  const code = unit.displayCode || unit.code;
  const campus = allUniversities.find((c) => c.slug === university)?.name ?? university.toUpperCase();
  // schema.org Course data: lets search engines show the unit and its rating out of 10.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${code}: ${unit.name}`,
    courseCode: code,
    description: `Student reviews and ratings for ${code} ${unit.name} at ${campus}.`,
    url: `https://ratemyunits.com/university/${university}/unit/${unit.id}`,
    provider: {
      "@type": "CollegeOrUniversity",
      name: campus,
      sameAs: `https://ratemyunits.com/university/${university}`,
    },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "onsite" },
    ...(stats && stats.totalReviews > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: (stats.averageRating * 2).toFixed(1),
            bestRating: 10,
            worstRating: 0,
            ratingCount: stats.totalReviews,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <UnitPageClient
        unit={unit}
        degreeSlug={degreeSlugFor(university, unit.faculty)}
        initialStats={stats}
        initialReviews={reviews as Parameters<typeof UnitPageClient>[0]["initialReviews"]}
      />
    </>
  );
}
