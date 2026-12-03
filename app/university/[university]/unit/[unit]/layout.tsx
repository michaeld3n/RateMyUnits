import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getUnitBySlugSync } from '@/lib/units-data';
import { BASE_URL, unitMetadata, unitPath, universityMeta } from '@/lib/unit-seo';

// Default metadata for the unit's reviews page. Sub-pages (resources, review form,
// share form, single resource) export their own.
export async function generateMetadata(
  { params }: { params: Promise<{ university: string; unit: string }> }
): Promise<Metadata> {
  const { university: uniSlug, unit: unitSlug } = await params;
  return unitMetadata(uniSlug, getUnitBySlugSync(uniSlug, unitSlug), 'reviews');
}

export default async function UnitLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ university: string; unit: string }>;
}) {
  const { university: uniSlug, unit: unitSlug } = await params;
  const unit = getUnitBySlugSync(uniSlug, unitSlug);
  const uni = universityMeta[uniSlug];
  if (!unit || !uni) return <>{children}</>;
  const code = unit.displayCode ?? unit.code;
  const pageUrl = BASE_URL + unitPath(uniSlug, unit);

  // Breadcrumbs for search results: Home › University › Unit.
  // The Course block (with its rating out of 10) is emitted by page.tsx, which has the review stats.
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'RateMyUnits', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: uni.name, item: `${BASE_URL}/university/${uniSlug}` },
      { '@type': 'ListItem', position: 3, name: `${code} ${unit.name}`, item: pageUrl },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c') }} />
      {children}
    </>
  );
}
