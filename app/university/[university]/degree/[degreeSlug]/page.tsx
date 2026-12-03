import { notFound } from "next/navigation";
import { allMajorsByDegree, allUnits } from "@/lib/units-data";
import { usydDegrees } from "@/lib/data/usyd-units";
import { uoaDegrees } from "@/lib/data/uoa-units";
import { unswDegrees } from "@/lib/data/unsw-units";
import { uwaDegrees } from "@/lib/data/uwa-units";
import { getUnitStats } from "@/lib/site-stats";
import DegreePageClient from "./DegreePageClient";

// Cached after the first visit; review numbers refresh at most once a minute.
export const revalidate = 60;
export function generateStaticParams() {
  return [];
}

const degreeMapsByUni: Record<string, Record<string, string>> = {
  usyd: usydDegrees,
  uoa: uoaDegrees,
  unsw: unswDegrees,
  uwa: uwaDegrees,
};

// Runs on the server: sends only this degree's name, majors and unit count.
// Its units are fetched separately (see useCatalogueUnits).
export default async function DegreePage({
  params,
}: {
  params: Promise<{ university: string; degreeSlug: string }>;
}) {
  const { university, degreeSlug } = await params;
  const degreeName = degreeMapsByUni[university]?.[degreeSlug];
  if (!degreeName) notFound();
  const majors = allMajorsByDegree[university]?.[degreeSlug] ?? [];
  const degreeUnits = allUnits.filter(
    (u) => u.universitySlug === university && u.majors?.some((m) => majors.includes(m)),
  );
  const allStats = await getUnitStats(university);
  const unitStats = Object.fromEntries(
    degreeUnits.filter((u) => allStats[u.code]).map((u) => [u.code, allStats[u.code]]),
  );
  return (
    <DegreePageClient
      degreeName={degreeName}
      majors={majors}
      unitCount={degreeUnits.length}
      unitStats={unitStats}
    />
  );
}
