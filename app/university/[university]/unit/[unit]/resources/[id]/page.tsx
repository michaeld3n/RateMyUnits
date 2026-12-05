import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getUnitBySlugSync } from "@/lib/units-data";
import { supabase } from "@/lib/supabase";
import { BASE_URL, unitPath, universityMeta } from "@/lib/unit-seo";
import ResourceDetailClient from "./ResourceDetailClient";
import { SHARE_IMAGE } from "@/lib/share-image";

// No pages are prebuilt at deploy time, but each one is cached after its first visit
// (without this, Next.js renders the route again for every request).
export function generateStaticParams() {
  return [];
}

// Titles change only when a resource is edited, so cache the page for 5 minutes.
export const revalidate = 300;

export async function generateMetadata(
  { params }: { params: Promise<{ university: string; unit: string; id: string }> },
): Promise<Metadata> {
  const { university, unit: unitSlug, id } = await params;
  const unit = getUnitBySlugSync(university, unitSlug);
  const uni = universityMeta[university];
  if (!unit || !uni || !supabase || !/^[0-9a-f-]{36}$/i.test(id)) return { robots: { index: false } };
  const { data } = await supabase
    .from("resources")
    .select("title,description,resource_category")
    .eq("id", id)
    .eq("is_approved", true)
    .maybeSingle();
  if (!data) return { title: "Resource not found", robots: { index: false } };
  const code = unit.displayCode ?? unit.code;
  const path = `${unitPath(university, unit)}/resources/${id}`;
  const title = `${data.title} · ${code} free study notes (${uni.shortName})`;
  const description = (data.description?.trim() || `Free ${code} ${unit.name} study resource shared by a ${uni.name} student.`).slice(0, 300);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: BASE_URL + path, siteName: "RateMyUnits", type: "article", images: [SHARE_IMAGE] },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ university: string; unit: string; id: string }>;
}) {
  const { university, unit: unitSlug } = await params;
  const unit = getUnitBySlugSync(university, unitSlug);
  if (!unit) notFound();
  return <ResourceDetailClient unit={unit} />;
}
