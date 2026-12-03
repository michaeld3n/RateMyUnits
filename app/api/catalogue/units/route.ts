import { NextRequest, NextResponse } from "next/server";
import { allMajorsByDegree, allUnits } from "@/lib/units-data";

// One university's units (optionally one degree's), so pages download only what they show.
// The catalogue changes only on deploy, so browsers and Netlify's CDN can cache it.
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const university = params.get("university") ?? "";
  const degree = params.get("degree");
  let units = allUnits.filter((u) => u.universitySlug === university);
  if (degree) {
    const majors = allMajorsByDegree[university]?.[degree] ?? [];
    units = units.filter((u) => u.majors?.some((m) => majors.includes(m)));
  }
  return NextResponse.json(
    units.map(({ id, code, displayCode, name, faculty, majors, universitySlug }) => ({
      id, code, displayCode, name, faculty, majors, universitySlug,
    })),
    { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" } },
  );
}
