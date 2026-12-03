import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getUnitBySlugSync } from "@/lib/units-data";
import { unitMetadata } from "@/lib/unit-seo";
import SubmitResourceClient from "./SubmitResourceClient";

// No pages are prebuilt at deploy time, but each one is cached after its first visit
// (without this, Next.js renders the route again for every request).
export function generateStaticParams() {
  return [];
}

export async function generateMetadata(
  { params }: { params: Promise<{ university: string; unit: string }> },
): Promise<Metadata> {
  const { university, unit } = await params;
  return unitMetadata(university, getUnitBySlugSync(university, unit), "share-resource");
}

export default async function Page({
  params,
}: {
  params: Promise<{ university: string; unit: string }>;
}) {
  const { university, unit: unitSlug } = await params;
  const unit = getUnitBySlugSync(university, unitSlug);
  if (!unit) notFound();
  return <SubmitResourceClient unit={unit} />;
}
