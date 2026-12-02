import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getUnitBySlugSync } from '@/lib/units-data';

const BASE_URL = 'https://ratemyunits.com';

const universityMeta: Record<string, { name: string; shortName: string; location: string }> = {
  usyd: { name: 'University of Sydney', shortName: 'USYD', location: 'Sydney' },
  uoa:  { name: 'University of Auckland', shortName: 'UoA', location: 'Auckland' },
  unsw: { name: 'UNSW Sydney', shortName: 'UNSW', location: 'Sydney' },
  uwa:  { name: 'University of Western Australia', shortName: 'UWA', location: 'Perth' },
};

export async function generateMetadata(
  { params }: { params: Promise<{ university: string; unit: string }> }
): Promise<Metadata> {
  const { university: uniSlug, unit: unitSlug } = await params;
  const unit = getUnitBySlugSync(uniSlug, unitSlug);
  const uni = universityMeta[uniSlug] ?? { name: uniSlug.toUpperCase(), shortName: uniSlug.toUpperCase(), location: '' };

  if (!unit) {
    return {
      title: `Unit Reviews | ${uni.shortName} | RateMyUnits`,
      description: `Student reviews for a ${uni.name} unit on RateMyUnits.`,
    };
  }

  const code = unit.displayCode ?? unit.code;
  const title = `${code} Reviews | ${unit.name} | ${uni.shortName}`;
  const description = `Student reviews for ${code} — ${unit.name} at ${uni.name}. See real ratings on workload, teaching quality, difficulty, and exam tips from students who've completed this unit.`;

  return {
    title,
    description,
    keywords: [
      `${code} review`,
      `${code} reviews`,
      `${code} ${uni.shortName}`,
      `${code} ${uni.name}`,
      `${code} rating`,
      `${code} difficulty`,
      `${code} workload`,
      `${unit.name} review`,
      `${unit.name} ${uni.shortName}`,
      `${uni.shortName} ${code} review`,
      `${uni.shortName} unit review`,
      `${uni.shortName} course review`,
      `is ${code} hard`,
      `${code} tips`,
    ],
    openGraph: {
      title,
      description,
      url: `https://ratemyunits.com/university/${uniSlug}/unit/${unitSlug}`,
      siteName: 'RateMyUnits',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
    alternates: {
      canonical: `/university/${uniSlug}/unit/${unitSlug}`,
    },
  };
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
  const uni = universityMeta[uniSlug] ?? { name: uniSlug.toUpperCase(), shortName: uniSlug.toUpperCase(), location: '' };
  const code = unit?.displayCode ?? unit?.code ?? unitSlug.toUpperCase();
  const pageUrl = `${BASE_URL}/university/${uniSlug}/unit/${unitSlug}`;

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: uni.name, item: `${BASE_URL}/university/${uniSlug}` },
      { '@type': 'ListItem', position: 3, name: code, item: pageUrl },
    ],
  };

  const courseLd = unit ? {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: unit.name,
    courseCode: code,
    description: `Student reviews for ${code} — ${unit.name} at ${uni.name}. Ratings on workload, teaching quality, and difficulty.`,
    provider: {
      '@type': 'CollegeOrUniversity',
      name: uni.name,
      sameAs: `${BASE_URL}/university/${uniSlug}`,
    },
    url: pageUrl,
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'onsite',
      location: uni.location,
    },
  } : null;

  const webPageLd = {
    '@context': 'https://schema.org',
    '@type': 'ReviewNewsArticle',
    name: unit ? `${code} Reviews — ${unit.name}` : `${code} Reviews`,
    url: pageUrl,
    about: courseLd ? { '@type': 'Course', name: unit!.name, courseCode: code } : undefined,
    publisher: {
      '@type': 'Organization',
      name: 'RateMyUnits',
      url: BASE_URL,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      {courseLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseLd) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }} />
      {children}
    </>
  );
}
