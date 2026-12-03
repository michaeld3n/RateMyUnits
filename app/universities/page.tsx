import { allUnits } from '@/lib/units-data';
import { usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { uwaMajorsByDegree } from '@/lib/data/uwa-units';
import { getSiteTotals } from '@/lib/site-stats';
import UniversitiesClient, { type UniversityStat } from './UniversitiesClient';

export const revalidate = 60;

export const metadata = {
  title: 'Universities · Unit Reviews & Free Study Notes',
  description: 'Student reviews and free study notes for units at the University of Sydney, University of Auckland and University of Western Australia.',
  alternates: { canonical: '/universities' },
};

const majorMapsByUni: Record<string, Record<string, string[]>> = {
  usyd: usydMajorsByDegree,
  uoa: uoaMajorsByDegree,
  uwa: uwaMajorsByDegree,
};

export default async function UniversitiesPage() {
  const totals = await getSiteTotals();
  const universityStats: Record<string, UniversityStat> = Object.fromEntries(
    Object.entries(majorMapsByUni).map(([slug, majors]) => [
      slug,
      {
        units: allUnits.filter((u) => u.universitySlug === slug).length,
        majors: Object.values(majors).flat().length,
        reviews: totals[slug]?.reviews ?? 0,
        testResources: totals[slug]?.testResources ?? 0,
        studyResources: totals[slug]?.studyResources ?? 0,
      },
    ]),
  );
  return <UniversitiesClient universityStats={universityStats} />;
}
