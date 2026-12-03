import { notFound } from "next/navigation";
import { allMajorsByDegree, allUnits, unitsInDegree } from "@/lib/units-data";
import { usydDegrees } from "@/lib/data/usyd-units";
import { uoaDegrees } from "@/lib/data/uoa-units";
import { unswDegrees } from "@/lib/data/unsw-units";
import { uwaDegrees } from "@/lib/data/uwa-units";
import { getUnitStats } from "@/lib/site-stats";
import UniversityPageClient from "./UniversityPageClient";

// Review numbers are refreshed at most once a minute.
export const revalidate = 60;

// No pages are prebuilt at deploy time, but each one is cached after its first visit
// (without this, Next.js renders the route again for every request).
export function generateStaticParams() {
  return [];
}

const degreeMapsByUni: Record<string, Record<string, string>> = {
  usyd: usydDegrees,
  uoa: uoaDegrees,
  unsw: unswDegrees,
  uwa: uwaDegrees,
};

// Runs on the server: the browser receives this university's degrees, majors and
// counts only. Its unit list is fetched on demand (see useCatalogueUnits).
export default async function UniversityPage({
  params,
}: {
  params: Promise<{ university: string }>;
}) {
  const { university } = await params;
  const degreeMap = degreeMapsByUni[university];
  if (!degreeMap) notFound();

  const unitStats = await getUnitStats(university);
  const units = allUnits.filter((u) => u.universitySlug === university);
  const majorMap = allMajorsByDegree[university] ?? {};
  const degrees = Object.entries(degreeMap).map(([slug, name]) => ({ slug, name }));
  const degreeUnitCounts = Object.fromEntries(degrees.map((d) => [d.slug, unitsInDegree(university, d.slug).length]));

  return (
    <UniversityPageClient
      university={university}
      degrees={degrees}
      majorMap={majorMap}
      unitCount={units.length}
      degreeUnitCounts={degreeUnitCounts}
      unitStats={unitStats}
    />
  );
}
