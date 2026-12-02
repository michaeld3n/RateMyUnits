// University names only. Kept separate from lib/units-data.ts so components that just
// need campus names (header, account pages, home counters) don't download all 491 units.
export interface University {
  slug: string;
  name: string;
  location: string;
  country: string;
  nicknames: string[]; // Common abbreviations/nicknames
}

// All universities
export const catalogueUniversities: University[] = [
  {
    slug: 'usyd',
    name: 'University of Sydney',
    location: 'Sydney, NSW, Australia',
    country: 'Australia',
    nicknames: ['USYD', 'Sydney Uni', 'Sydney University', 'USyd']
  },
  {
    slug: 'uoa',
    name: 'University of Auckland',
    location: 'Auckland, New Zealand',
    country: 'New Zealand',
    nicknames: ['UOA', 'Auckland Uni', 'Auckland University', 'UoA']
  },
  {
    slug: 'unsw',
    name: 'University of New South Wales',
    location: 'Sydney, NSW, Australia',
    country: 'Australia',
    nicknames: ['UNSW', 'UNSW Sydney', 'New South Wales', 'NSW Uni']
  },
  {
    slug: 'uwa',
    name: 'University of Western Australia',
    location: 'Perth, WA, Australia',
    country: 'Australia',
    nicknames: ['UWA', 'UWA Perth', 'Western Australia']
  }
];

export const allUniversities = catalogueUniversities.filter(campus => campus.slug !== 'unsw');
