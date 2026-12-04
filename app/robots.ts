import { MetadataRoute } from 'next'
 
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        // The catalogue API stays open so search engines can render unit lists.
        allow: ['/', '/api/catalogue/'],
        disallow: ['/api/', '/admin/'],
      },
    ],
    sitemap: 'https://ratemyunits.com/sitemap.xml',
  }
}