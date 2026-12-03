import { notFound } from "next/navigation";
import { getUnitBySlugSync } from "@/lib/units-data";
import ResourceDetailClient from "./ResourceDetailClient";

// No pages are prebuilt at deploy time, but each one is cached after its first visit
// (without this, Next.js renders the route again for every request).
export function generateStaticParams() {
  return [];
}

export default async function Page({
  params,
}: {
  params: Promise<{ university: string; unit: string }>;
}) {
  const { university, unit: unitSlug } = await params;
  const unit = getUnitBySlugSync(university, unitSlug);
  if (!unit) notFound();
  return <ResourceDetailClient unit={unit} />;
}
