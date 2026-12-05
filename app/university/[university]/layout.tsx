import {notFound} from 'next/navigation';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SHARE_IMAGE } from "@/lib/share-image";

const BASE_URL = 'https://ratemyunits.com';

const universityMeta: Record<string, {
  name: string;
  shortName: string;
  location: string;
  country: string;
}> = {
  usyd: { name: 'University of Sydney', shortName: 'USYD', location: 'Sydney, NSW', country: 'Australia' },
  uoa:  { name: 'University of Auckland', shortName: 'UoA', location: 'Auckland', country: 'New Zealand' },
  uwa:  { name: 'University of Western Australia', shortName: 'UWA', location: 'Perth, WA', country: 'Australia' },
};

export async function generateMetadata(
  { params }: { params: Promise<{ university: string }> }
): Promise<Metadata> {
  const { university: slug } = await params;
  const uni = universityMeta[slug];

  if (!uni) {
    return { title: 'University Reviews | RateMyUnits' };
  }

  const title = `${uni.shortName} Unit Reviews & Free Study Notes · ${uni.name}`;
  const description = `Honest student reviews of ${uni.name} (${uni.shortName}) units, rated out of 10 on workload, difficulty, teaching and assessments, plus free study notes and past resources shared by ${uni.location} students.`;

  return {
    // Keep the site-wide suffix for this page and every degree and unit page below it.
    title: { default: title, template: '%s | RateMyUnits' },
    description,
    keywords: [
      `${uni.shortName} unit review`,
      `${uni.shortName} unit reviews`,
      `${uni.shortName} review`,
      `${uni.shortName} reviews`,
      `${uni.shortName} course review`,
      `${uni.shortName} course reviews`,
      `${uni.shortName} course ratings`,
      `${uni.shortName} subject review`,
      `${uni.shortName} subject reviews`,
      `best ${uni.shortName} units`,
      `${uni.shortName} unit ratings`,
      `${uni.name} reviews`,
      `${uni.name} unit reviews`,
      `${uni.name} course ratings`,
      `${uni.location} university reviews`,
      `${uni.country} university unit reviews`,
    ],
    openGraph: {
      title,
      description,
      url: `https://ratemyunits.com/university/${slug}`,
      siteName: 'RateMyUnits',
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      images: [SHARE_IMAGE.url],
      title,
      description,
    },
    alternates: {
      canonical: `/university/${slug}`,
    },
  };
}

export default async function UniversityLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ university: string }>;
}) {
  const { university: slug } = await params;
  if (slug === 'unsw') notFound();
  const uni = universityMeta[slug];
  const pageUrl = `${BASE_URL}/university/${slug}`;

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: uni?.name ?? slug.toUpperCase(), item: pageUrl },
    ],
  };

  const orgLd = uni ? {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    name: uni.name,
    alternateName: uni.shortName,
    location: {
      '@type': 'Place',
      name: uni.location,
      addressCountry: uni.country,
    },
    sameAs: pageUrl,
  } : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      {orgLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />}
      {children}
    </>
  );
}
