import { NextResponse } from "next/server";
import { allMajorsByDegree, allUnits } from "@/lib/units-data";

// One university's units (/api/catalogue/units/usyd) or one degree's
// (/api/catalogue/units/usyd/bachelor-of-science), so pages download only what they show.
// The university and degree are in the path, not the query string: Netlify's CDN caches
// by path, and a query-string version served one university's units to every campus.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ university: string; degree?: string[] }> },
) {
  const { university, degree: degreePath } = await params;
  const degree = degreePath?.[0];
  let units = allUnits.filter((u) => u.universitySlug === university);
  if (degree) {
    const majors = allMajorsByDegree[university]?.[degree] ?? [];
    units = units.filter((u) => u.majors?.some((m) => majors.includes(m)));
  }
  return NextResponse.json(
    units.map(({ id, code, displayCode, name, faculty, majors, universitySlug }) => ({
      id, code, displayCode, name, faculty, majors, universitySlug,
    })),
    {
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
        // Belt and braces: tell Netlify's cache the full path is the key.
        "Netlify-Vary": "query",
      },
    },
  );
}
