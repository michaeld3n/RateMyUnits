import type { Metadata } from "next";
import type { Unit } from "@/lib/units-data";

// Search titles and descriptions for unit pages. Students search "BUSS1030",
// "BUSS1030 usyd", "BUSS1030 reviews" or "BUSS1030 notes", so the unit code leads
// every title and the description names the university in full.
// (The root layout appends " | RateMyUnits" to each title.)

export const BASE_URL = "https://ratemyunits.com";

export const universityMeta: Record<string, { name: string; shortName: string; location: string }> = {
  usyd: { name: "University of Sydney", shortName: "USYD", location: "Sydney" },
  uoa: { name: "University of Auckland", shortName: "UoA", location: "Auckland" },
  unsw: { name: "UNSW Sydney", shortName: "UNSW", location: "Sydney" },
  uwa: { name: "University of Western Australia", shortName: "UWA", location: "Perth" },
};

export type UnitPageKind = "reviews" | "resources" | "write-review" | "share-resource";

/** The one URL each unit page should be indexed under (lowercase catalogue id). */
export const unitPath = (uniSlug: string, unit: Unit) => `/university/${uniSlug}/unit/${unit.id.toLowerCase()}`;

export function unitMetadata(uniSlug: string, unit: Unit | null, kind: UnitPageKind): Metadata {
  const uni = universityMeta[uniSlug] ?? { name: uniSlug.toUpperCase(), shortName: uniSlug.toUpperCase(), location: "" };
  if (!unit) return { title: `Unit not found · ${uni.shortName}`, robots: { index: false } };

  const code = unit.displayCode ?? unit.code;
  const base = unitPath(uniSlug, unit);
  const page = {
    reviews: {
      path: base,
      title: `${code} Student Reviews & Free Study Notes · ${unit.name} (${uni.shortName})`,
      description: `Is ${code} hard? Read honest student reviews of ${code} ${unit.name} at the ${uni.name}: workload, difficulty, teaching, assessments and exam tips, rated out of 10. Plus free ${code} study notes shared by students.`,
    },
    resources: {
      path: `${base}/resources`,
      title: `${code} Free Study Notes, Past Exams & Resources · ${unit.name} (${uni.shortName})`,
      description: `Free ${code} study notes, summaries, practice exams and assignment help for ${unit.name} at the ${uni.name}, shared by students. No paywall, no account needed.`,
    },
    "write-review": {
      path: `${base}/review`,
      title: `Review ${code} · ${unit.name} (${uni.shortName})`,
      description: `Took ${code} at the ${uni.name}? Rate it on twelve criteria and help the next cohort. Guests welcome.`,
    },
    "share-resource": {
      path: `${base}/resources/submit`,
      title: `Share ${code} notes · ${unit.name} (${uni.shortName})`,
      description: `Upload notes or a Google Drive link for ${code} ${unit.name} and help other ${uni.shortName} students. Free, and no account needed.`,
    },
  }[kind];

  // Forms are useful to visitors but shouldn't compete with the unit page in search.
  const indexable = kind === "reviews" || kind === "resources";
  return {
    title: page.title,
    description: page.description,
    keywords: [
      code,
      `${code} ${uni.shortName}`,
      `${code} reviews`,
      `${code} review`,
      `${code} notes`,
      `${code} study notes`,
      `${code} past exams`,
      `is ${code} hard`,
      `${code} ${unit.name}`,
      `${unit.name} ${uni.shortName}`,
    ],
    alternates: { canonical: page.path },
    robots: indexable ? undefined : { index: false, follow: true },
    openGraph: { title: page.title, description: page.description, url: BASE_URL + page.path, siteName: "RateMyUnits", type: "website" },
    twitter: { card: "summary", title: page.title, description: page.description },
  };
}
