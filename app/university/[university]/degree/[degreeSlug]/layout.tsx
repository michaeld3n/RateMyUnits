import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { usydDegrees } from '@/lib/data/usyd-units';
import { uoaDegrees } from '@/lib/data/uoa-units';
import { unswDegrees } from '@/lib/data/unsw-units';
import { uwaDegrees } from '@/lib/data/uwa-units';
import { SHARE_IMAGE } from "@/lib/share-image";

const universityMeta: Record<string, { name: string; shortName: string }> = {
  usyd: { name: 'University of Sydney', shortName: 'USYD' },
  uoa:  { name: 'University of Auckland', shortName: 'UoA' },
  unsw: { name: 'UNSW Sydney', shortName: 'UNSW' },
  uwa:  { name: 'University of Western Australia', shortName: 'UWA' },
};

const allDegrees: Record<string, Record<string, string>> = {
  usyd: usydDegrees,
  uoa:  uoaDegrees,
  unsw: unswDegrees,
  uwa:  uwaDegrees,
};

export async function generateMetadata(
  { params }: { params: Promise<{ university: string; degreeSlug: string }> }
): Promise<Metadata> {
  const { university: uniSlug, degreeSlug } = await params;
  const uni = universityMeta[uniSlug] ?? { name: uniSlug.toUpperCase(), shortName: uniSlug.toUpperCase() };
  const degreeName = allDegrees[uniSlug]?.[degreeSlug] ?? degreeSlug.replace(/-/g, ' ');

  const title = `${uni.shortName} ${degreeName} Unit Reviews · ${uni.name}`;
  const description = `Browse student reviews for ${uni.name} ${degreeName} units. Find ratings on workload, teaching quality, and difficulty for ${degreeName.toLowerCase()} courses at ${uni.shortName}.`;

  return {
    title: { default: title, template: '%s | RateMyUnits' },
    description,
    keywords: [
      `${uni.shortName} ${degreeName} units`,
      `${uni.shortName} ${degreeName} reviews`,
      `${uni.shortName} ${degreeName.toLowerCase()} review`,
      `${uni.name} ${degreeName} units`,
      `${uni.shortName} unit review`,
      `${uni.shortName} course review`,
      `best ${uni.shortName} ${degreeName.toLowerCase()} units`,
    ],
    openGraph: {
      title,
      description,
      url: `https://ratemyunits.com/university/${uniSlug}/degree/${degreeSlug}`,
      siteName: 'RateMyUnits',
      images: [SHARE_IMAGE],
    },
    alternates: {
      canonical: `/university/${uniSlug}/degree/${degreeSlug}`,
    },
  };
}

export default function DegreeLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
