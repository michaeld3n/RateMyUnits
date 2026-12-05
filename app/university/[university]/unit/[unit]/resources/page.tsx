import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getUnitBySlugSync } from "@/lib/units-data";
import { unitMetadata } from "@/lib/unit-seo";
import { supabase } from "@/lib/supabase";
import ResourcesPageClient, { type Resource } from "./ResourcesPageClient";

// No pages are prebuilt at deploy time, but each one is cached after its first visit
// (without this, Next.js renders the route again for every request).
export function generateStaticParams() {
  return [];
}

// Server-rendered list, refreshed at most once a minute (like the unit page).
export const revalidate = 60;

async function approvedResources(unitCode: string, university: string): Promise<Resource[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("resources")
    .select("id,unit_code,university_slug,title,description,resource_type,content,file_name,file_url,submitter_name,like_count,dislike_count,resource_category,created_at")
    .eq("unit_code", unitCode)
    .eq("university_slug", university)
    .eq("is_approved", true);
  return error || !data ? null : (data as Resource[]);
}

export async function generateMetadata(
  { params }: { params: Promise<{ university: string; unit: string }> },
): Promise<Metadata> {
  const { university, unit } = await params;
  return unitMetadata(university, getUnitBySlugSync(university, unit), "resources");
}

export default async function Page({
  params,
}: {
  params: Promise<{ university: string; unit: string }>;
}) {
  const { university, unit: unitSlug } = await params;
  const unit = getUnitBySlugSync(university, unitSlug);
  if (!unit) notFound();
  const resources = await approvedResources(unit.code, university);
  return <ResourcesPageClient unit={unit} initialResources={resources} />;
}
