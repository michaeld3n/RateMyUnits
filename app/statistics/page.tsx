import type { Metadata } from 'next';
import { allUniversities, allUnits } from '@/lib/units-data';
import { usydDegrees, usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaDegrees, uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { uwaDegrees, uwaMajorsByDegree } from '@/lib/data/uwa-units';
import { getSiteTotals } from '@/lib/site-stats';
import StatisticsClient, { type UniversityRow } from './StatisticsClient';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Statistics',
  description: 'How many universities, degrees, units, student reviews and free study resources RateMyUnits covers, updated every minute.',
  alternates: { canonical: 'https://ratemyunits.com/statistics' },
};

const catalogue = [
  { name: 'University of Sydney', slug: 'usyd', degrees: usydDegrees, majors: usydMajorsByDegree },
  { name: 'University of Auckland', slug: 'uoa', degrees: uoaDegrees, majors: uoaMajorsByDegree },
  { name: 'University of Western Australia', slug: 'uwa', degrees: uwaDegrees, majors: uwaMajorsByDegree },
];

export default async function StatisticsPage() {
  const totals = await getSiteTotals();
  const rows: UniversityRow[] = catalogue.map((c) => ({
    name: c.name,
    slug: c.slug,
    degrees: Object.keys(c.degrees).length,
    majors: Object.values(c.majors).flat().length,
    units: allUnits.filter((u) => u.universitySlug === c.slug).length,
  }));
  return (
    <StatisticsClient
      universityCount={allUniversities.length}
      totalDegrees={rows.reduce((n, r) => n + r.degrees, 0)}
      totalMajors={rows.reduce((n, r) => n + r.majors, 0)}
      totalUnits={rows.reduce((n, r) => n + r.units, 0)}
      totalReviews={totals.all.reviews}
      totalResources={totals.all.resources}
      universityBreakdown={rows}
      universityReviews={Object.fromEntries(rows.map((r) => [r.slug, totals[r.slug]?.reviews ?? 0]))}
      universityResources={Object.fromEntries(rows.map((r) => [r.slug, totals[r.slug]?.resources ?? 0]))}
    />
  );
}
