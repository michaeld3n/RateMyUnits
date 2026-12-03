import { NextResponse } from "next/server";
import { allUnits, unitsInDegree } from "@/lib/units-data";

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
  const units = degree ? unitsInDegree(university, degree) : allUnits.filter((u) => u.universitySlug === university);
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
