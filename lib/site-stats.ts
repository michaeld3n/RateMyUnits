import { supabase } from "@/lib/supabase";
import { allUniversities } from "@/lib/universities";

// Review and resource numbers for pages. Reads the stored totals kept by database
// triggers (migration 11, supabase/migrations/20261203000200_stored_statistics.sql).
// Until that migration is applied, falls back to counting rows the old way.

export type UniversityTotals = { reviews: number; resources: number; testResources: number; studyResources: number };
export type UnitStat = { count: number; avgRating: number; academicsRating: number; studentExperienceRating: number; resources: number };

const TEST_CATEGORIES = ["assignments", "exams", "quizzes", "practicals"];
const empty = (): UniversityTotals => ({ reviews: 0, resources: 0, testResources: 0, studyResources: 0 });

/** Totals for each visible university, plus the sum across them under "all". */
export async function getSiteTotals(): Promise<Record<string, UniversityTotals>> {
  const slugs = allUniversities.map((u) => u.slug);
  const out: Record<string, UniversityTotals> = Object.fromEntries([...slugs, "all"].map((s) => [s, empty()]));
  if (!supabase) return out;

  const stored = await supabase
    .from("university_stats")
    .select("university_slug,review_count,resource_count,test_resource_count,study_resource_count")
    .in("university_slug", slugs);
  if (!stored.error && stored.data) {
    for (const row of stored.data) {
      out[row.university_slug] = {
        reviews: row.review_count,
        resources: row.resource_count,
        testResources: row.test_resource_count,
        studyResources: row.study_resource_count,
      };
    }
  } else {
    // Fallback: count per university (slower; only before migration 11).
    await Promise.all(
      slugs.map(async (slug) => {
        const [reviews, resources] = await Promise.all([
          supabase!
            .from("reviews")
            .select("units!inner(universities!inner(slug))", { count: "exact", head: true })
            .eq("status", "approved")
            .eq("units.universities.slug", slug),
          supabase!.from("resources").select("resource_category").eq("university_slug", slug).eq("is_approved", true),
        ]);
        const rows = resources.data ?? [];
        out[slug] = {
          reviews: reviews.count ?? 0,
          resources: rows.length,
          testResources: rows.filter((r) => TEST_CATEGORIES.includes(r.resource_category)).length,
          studyResources: rows.filter((r) => r.resource_category === "general_notes").length,
        };
      }),
    );
  }
  for (const slug of slugs) {
    for (const key of Object.keys(out.all) as (keyof UniversityTotals)[]) out.all[key] += out[slug][key];
  }
  return out;
}

/** Per-unit review and resource numbers for one university, keyed by unit code.
 *  Only units with at least one review or resource are included. */
export async function getUnitStats(universitySlug: string): Promise<Record<string, UnitStat>> {
  const out: Record<string, UnitStat> = {};
  if (!supabase) return out;
  const blank = (): UnitStat => ({ count: 0, avgRating: 0, academicsRating: 0, studentExperienceRating: 0, resources: 0 });

  const { data: uni } = await supabase.from("universities").select("id").eq("slug", universitySlug).maybeSingle();
  const [units, storedReviews, storedResources] = await Promise.all([
    uni ? supabase.from("units").select("id,code").eq("university_id", uni.id) : Promise.resolve({ data: [] as { id: string; code: string }[] }),
    uni
      ? supabase.from("unit_review_stats").select("unit_id,review_count,avg_overall,avg_academics,avg_experience").eq("university_id", uni.id).gt("review_count", 0)
      : Promise.resolve({ data: [], error: null }),
    supabase.from("unit_resource_stats").select("unit_code,resource_count").eq("university_slug", universitySlug).gt("resource_count", 0),
  ]);
  const codeById = new Map((units.data ?? []).map((u) => [u.id, u.code]));

  if (!storedReviews.error && storedReviews.data) {
    for (const row of storedReviews.data) {
      const code = codeById.get(row.unit_id);
      if (!code) continue;
      out[code] = {
        ...blank(),
        count: row.review_count,
        avgRating: Number(row.avg_overall) || 0,
        academicsRating: Number(row.avg_academics) || 0,
        studentExperienceRating: Number(row.avg_experience) || 0,
      };
    }
  } else if (codeById.size) {
    // Fallback: average the approved reviews of this university's units.
    const { data: reviews } = await supabase
      .from("reviews")
      .select("unit_id,overall_rating,instructional_clarity,difficulty,workload,assessment_fairness,content_clarity,support_access,enjoyment,stress,value_for_effort,career_relevance,learning_value,satisfaction")
      .in("unit_id", [...codeById.keys()])
      .eq("status", "approved");
    const sums: Record<string, { n: number; o: number; a: number; e: number }> = {};
    for (const r of reviews ?? []) {
      const code = codeById.get(r.unit_id);
      if (!code) continue;
      const s = (sums[code] ??= { n: 0, o: 0, a: 0, e: 0 });
      s.n++;
      s.o += Number(r.overall_rating) || 0;
      s.a += ((r.instructional_clarity || 0) + (r.difficulty || 0) + (r.workload || 0) + (r.assessment_fairness || 0) + (r.content_clarity || 0) + (r.support_access || 0)) / 6;
      s.e += ((r.enjoyment || 0) + (r.stress || 0) + (r.value_for_effort || 0) + (r.career_relevance || 0) + (r.learning_value || 0) + (r.satisfaction || 0)) / 6;
    }
    for (const [code, s] of Object.entries(sums))
      out[code] = { ...blank(), count: s.n, avgRating: s.o / s.n, academicsRating: s.a / s.n, studentExperienceRating: s.e / s.n };
  }

  if (!storedResources.error && storedResources.data) {
    for (const row of storedResources.data) (out[row.unit_code] ??= blank()).resources = row.resource_count;
  } else {
    const { data } = await supabase.from("resources").select("unit_code").eq("university_slug", universitySlug).eq("is_approved", true);
    for (const row of data ?? []) (out[row.unit_code] ??= blank()).resources++;
  }
  return out;
}
