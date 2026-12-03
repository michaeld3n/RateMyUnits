import ScoreStars from "./ScoreStars";
import Link from "next/link";
import { FileText, MessageSquare } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { allUnits, allUniversities } from "@/lib/units-data";

type Review = {
  id: string;
  overall_rating: number;
  display_name: string;
  is_anonymous: boolean;
  review_text: string | null;
  study_tips: string | null;
  created_at: string;
  units: { code: string; universities: { slug: string } };
};
// University names come from the local catalogue (lib/units-data.ts), not Supabase.
const campusName = (slug: string) =>
  allUniversities.find((c) => c.slug === slug)?.name ?? slug.toUpperCase();
export default async function HomeFeed() {
  const visible = allUniversities.map((c) => c.slug);
  const [reviews, resources] = await Promise.all([
    supabase
      ?.from("reviews")
      .select(
        "id,overall_rating,display_name,is_anonymous,review_text,study_tips,created_at,units!inner(code,universities!inner(slug))",
      )
      .eq("status", "approved")
      .in("units.universities.slug", visible)
      .order("created_at", { ascending: false })
      .limit(14)
      .returns<Review[]>(),
    supabase
      ?.from("resources")
      .select("id,title,unit_code,university_slug,resource_category")
      .eq("is_approved", true)
      .in("university_slug", visible)
      .order("created_at", { ascending: false })
      .limit(14),
  ]);
  return (
    <div id="student-activity" className="home-feed">
      <section>
        <h2 id="latest-reviews">
          <MessageSquare aria-hidden="true" size={22} />
          Latest student reviews
        </h2>
        <div
          className="feed-list"
          role="region"
          tabIndex={0}
          aria-labelledby="latest-reviews"
        >
          {reviews?.data?.map((r) => {
            const unit = allUnits.find(
              (u) =>
                u.code === r.units.code &&
                u.universitySlug === r.units.universities.slug,
            );
            if (!unit) return null;
            return (
              <Link
                key={r.id}
                href={
                  "/university/" +
                  unit.universitySlug +
                  "/unit/" +
                  unit.id +
                  "#review-" +
                  r.id
                }
              >
                <span className="feed-code">
                  <MessageSquare size={16} />
                  {unit.displayCode || unit.code}
                </span>
                <h3>{unit.name}</h3>
                <span className="feed-campus">{campusName(unit.universitySlug)}</span>
                <span className="feed-rating"><ScoreStars rating={r.overall_rating}/></span>
                {(r.review_text || r.study_tips) && (
                  <p>{r.review_text || r.study_tips}</p>
                )}
                <small>
                  {r.is_anonymous
                    ? "Anonymous Student"
                    : r.display_name || "Anonymous Student"}{" "}
                  ·{" "}
                  {new Date(r.created_at).toLocaleDateString("en-AU", {
                    month: "short",
                    year: "numeric",
                    timeZone: "Australia/Sydney",
                  })}
                </small>
              </Link>
            );
          })}
          {!reviews?.data?.length && (
            <p>
              {reviews?.error
                ? "Reviews are temporarily unavailable."
                : "No published reviews yet."}
            </p>
          )}
        </div>
      </section>
      <section>
        <h2 id="shared-resources">
          <FileText aria-hidden="true" size={22} />
          Shared study resources
        </h2>
        <div
          className="feed-list"
          role="region"
          tabIndex={0}
          aria-labelledby="shared-resources"
        >
          {resources?.data?.map((r) => {
            const u = allUnits.find(
              (u) =>
                u.code === r.unit_code &&
                u.universitySlug === r.university_slug,
            );
            if (!u) return null;
            return (
              <Link
                key={r.id}
                href={
                  "/university/" +
                  u.universitySlug +
                  "/unit/" +
                  u.id +
                  "/resources/" +
                  r.id
                }
              >
                <span className="feed-code">
                  <FileText size={17} />
                  {u.displayCode || u.code}
                </span>
                <h3>{r.title}</h3>
                <small>
                  {r.resource_category?.replaceAll("_", " ").replace(/^./, (first: string) => first.toUpperCase())} ·{" "}
                  {campusName(u.universitySlug)}
                </small>
              </Link>
            );
          })}
          {!resources?.data?.length && (
            <p>
              {resources?.error
                ? "Resources are temporarily unavailable."
                : "No approved resources yet."}
            </p>
          )}
        </div>
        <Link className="home-browse" href="/explore">
          Find a unit to share a resource
        </Link>
      </section>
    </div>
  );
}
