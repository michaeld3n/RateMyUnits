import { notFound } from "next/navigation";
import { allMajorsByDegree, allUnits } from "@/lib/units-data";
import { usydDegrees } from "@/lib/data/usyd-units";
import { uoaDegrees } from "@/lib/data/uoa-units";
import { unswDegrees } from "@/lib/data/unsw-units";
import { uwaDegrees } from "@/lib/data/uwa-units";
import DegreePageClient from "./DegreePageClient";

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
  searchParams,
}: {
  params: Promise<{ university: string; degreeSlug: string }>;
  searchParams: Promise<{ major?: string | string[] }>;
}) {
  const { university, degreeSlug } = await params;
  const { major } = await searchParams;
  const degreeName = degreeMapsByUni[university]?.[degreeSlug];
  if (!degreeName) notFound();
  const majors = allMajorsByDegree[university]?.[degreeSlug] ?? [];
  const unitCount = allUnits.filter(
    (u) => u.universitySlug === university && u.majors?.some((m) => majors.includes(m)),
  ).length;
  return (
    <DegreePageClient
      degreeName={degreeName}
      majors={majors}
      unitCount={unitCount}
      initialMajor={typeof major === "string" ? major : ""}
    />
  );
}
