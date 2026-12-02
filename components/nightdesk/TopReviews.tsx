import { supabase } from "@/lib/supabase";
import { allUnits, allUniversities } from "@/lib/units-data";
import ReviewCarousel, { type CarouselReview } from "./ReviewCarousel";

type Row = {
  id: string;
  overall_rating: number;
  display_name: string;
  is_anonymous: boolean;
  review_text: string | null;
  study_tips: string | null;
  like_count: number | null;
  created_at: string;
  units: { code: string; universities: { slug: string } };
};

// The 20 most helpful approved reviews that include written text (helpful votes, newest first on ties).
export default async function TopReviews() {
  const visible = allUniversities.map((c) => c.slug);
  const { data } =
    (await supabase
      ?.from("reviews")
      .select(
        "id,overall_rating,display_name,is_anonymous,review_text,study_tips,like_count,created_at,units!inner(code,universities!inner(slug))",
      )
      .eq("status", "approved")
      .in("units.universities.slug", visible)
      .not("review_text", "is", null)
      .neq("review_text", "")
      .order("like_count", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(40)
      .returns<Row[]>()) ?? {};

  const reviews: CarouselReview[] = (data ?? []).flatMap((r) => {
    const unit = allUnits.find(
      (u) => u.code === r.units.code && u.universitySlug === r.units.universities.slug,
    );
    const text = r.review_text?.trim();
    if (!unit || !text) return [];
    return [
      {
        id: r.id,
        href: `/university/${unit.universitySlug}/unit/${unit.id}#review-${r.id}`,
        code: unit.displayCode || unit.code,
        unitName: unit.name,
        campus: allUniversities.find((c) => c.slug === unit.universitySlug)?.name ?? unit.universitySlug,
        rating: r.overall_rating,
        text,
        likes: r.like_count ?? 0,
        author: r.is_anonymous ? "Anonymous Student" : r.display_name || "Anonymous Student",
      },
    ];
  });

  if (reviews.length < 2) return null;
  return <ReviewCarousel reviews={reviews.slice(0, 20)} />;
}
