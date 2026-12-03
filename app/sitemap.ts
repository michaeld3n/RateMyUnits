import { MetadataRoute } from 'next'
import { getAllUnitsSync } from '@/lib/units-data'
import { allUniversities } from '@/lib/universities'
import { usydDegrees } from '@/lib/data/usyd-units'
import { uoaDegrees } from '@/lib/data/uoa-units'
import { unswDegrees } from '@/lib/data/unsw-units'
import { uwaDegrees } from '@/lib/data/uwa-units'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://ratemyunits.com'
  
  // Units at the universities shown on the site (UNSW stays hidden for now).
  const visible = new Set(allUniversities.map((u) => u.slug))
  const units = getAllUnitsSync().filter((u) => visible.has(u.universitySlug))
  
  // Static pages
  const staticPages = [
    {url: baseUrl + "/explore", lastModified: new Date(), changeFrequency:"weekly" as const, priority:0.9},
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/universities`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/statistics`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/search`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/work-with-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/guidelines`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
  ]

  // University pages
  const universities = allUniversities.map((u) => u.slug)
  const universityPages = universities.map((uni) => ({
    url: `${baseUrl}/university/${uni}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }))

  // Degree pages
  const degreeMap: Record<string, Record<string, string>> = {
    usyd: usydDegrees,
    uoa:  uoaDegrees,
    unsw: unswDegrees,
    uwa:  uwaDegrees,
  }
  const degreePages = universities.flatMap((uni) =>
    Object.keys(degreeMap[uni] ?? {}).map((degreeSlug) => ({
      url: `${baseUrl}/university/${uni}/degree/${degreeSlug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))
  )

  // Unit pages, at the same lowercase URL each page declares as canonical. (Using the
  // unit code here produced 404s for UWA units like ECON1101-UWA, whose URL is econ1101.)
  const unitPages = units.flatMap((unit) => {
    const path = `${baseUrl}/university/${unit.universitySlug}/unit/${unit.id.toLowerCase()}`
    return [
      { url: path, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
      { url: `${path}/resources`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.7 },
    ]
  })

  const extraPages = [
    { url: `${baseUrl}/how-we-score`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.5 },
  ]

  return [...staticPages, ...extraPages, ...universityPages, ...degreePages, ...unitPages]
}