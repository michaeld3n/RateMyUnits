'use client';

import { Search } from 'lucide-react';
import AdUnit from '@/components/AdUnit';
import ShowMoreBar from '@/components/nightdesk/ShowMoreBar';
import { AD_SLOTS } from '@/lib/ads';
import UniversityHero from '@/components/nightdesk/UniversityHero';
import { universityProfiles } from '@/lib/university-profiles';
import { useState, useEffect, useRef } from 'react';


import UnitCard from '@/components/UnitCard';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';
import { useCatalogueUnits } from '@/lib/use-catalogue-units';
import type { UnitStat } from '@/lib/site-stats';

interface University {
  name: string;
  logo: string;
}

// University information
const universities: Record<string, University> = {
  usyd: {
    name: 'University of Sydney',
    logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg'
  },
  uoa: {
    name: 'University of Auckland',
    logo: 'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj'
  },
  unsw: {
    name: 'University of New South Wales',
    logo: 'https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj'
  },
  uwa: {
    name: 'University of Western Australia',
    logo: 'https://coursera-university-assets.s3.amazonaws.com/fa/e5fc20724e11e5bf36bff635f1f3bb/UWA-Full-Ver-CMYK3.png'
  }
};

// Degree data maps by university
const degreeDescriptions: Record<string, Record<string, string>> = {
  usyd: {
    'business': 'Sydney Business School • Established 1920 • 14,000+ students',
    'science': 'Faculty of Science • Established 1882 • 9,000+ students',
    'engineering': 'Faculty of Engineering • Established 1883 • 7,500+ students',
    'law': 'Sydney Law School • Established 1855 (oldest in Australia) • 3,500+ students',
    'arts-social-sciences': 'Faculty of Arts and Social Sciences • Established 1852 • Over 8,000 students enrolled',
    'architecture-design-planning': 'Sydney School of Architecture, Design and Planning • Established 1919 • 2,000+ students',
    'music': 'Sydney Conservatorium of Music • Established 1915 • 1,200+ students',
    'medicine-health': 'Sydney Medical School & Faculty of Health Sciences • Medical School established 1856 • 7,000+ students'
  },
  uoa: {
    'engineering': 'Faculty of Engineering • Established 1883 • 5,000+ students',
    'commerce': 'Business School • Established 1963 • 9,000+ students',
    'arts-social-sciences': 'Faculty of Arts • Established 1883 • 7,000+ students',
    'science': 'Faculty of Science • Established 1883 • 6,500+ students',
    'law': 'Faculty of Law • Established 1883 • 2,500+ students',
    'medicine-health': 'Faculty of Medical & Health Sciences • Established 1968 • 5,500+ students'
  },
  unsw: {
    'engineering': 'Faculty of Engineering • Established 1949 • 13,000+ students',
    'commerce': 'UNSW Business School • Established 1959 • 15,000+ students',
    'science': 'Faculty of Science • Established 1949 • 8,000+ students',
    'arts-social-sciences': 'Faculty of Arts, Design & Architecture • Established 1960 • 6,000+ students',
    'law': 'UNSW Law & Justice • Established 1971 • 3,000+ students',
    'medicine-health': 'Faculty of Medicine & Health • Established 2020 (merger) • 6,000+ students'
  },
  uwa: {
    'business': 'UWA Business School • Established 1913 • 7,000+ students',
    'law': 'UWA Law School • Established 1927 • 2,000+ students',
    'arts-and-social-sciences': 'Faculty of Arts, Business, Law and Education • 8,000+ students',
    'engineering': 'School of Engineering • Established 1900 • 4,500+ students',
    'computer-science': 'School of Physics, Mathematics and Computing • 2,500+ students',
    'science': 'Faculty of Science • Established 1913 • 6,000+ students',
    'health-and-medical-sciences': 'Faculty of Health and Medical Sciences • 5,000+ students',
    'mathematics-and-statistics': 'School of Physics, Mathematics and Computing • 1,500+ students'
  }
};

// The server page passes the degree's name and majors; this degree's units are
// fetched on their own, so the page never downloads the full catalogue.
export default function DegreePageClient({
  degreeName,
  majors,
  unitCount,
  unitStats,
}: {
  degreeName: string;
  majors: string[];
  unitCount: number;
  unitStats: Record<string, UnitStat>;
}) {
  const params = useParams();
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages } = useBackground();
  const slug = params.university as string;
  const degreeSlug = params.degreeSlug as string;
  
  // Get university info
  const university = universities[slug];
  
  const description = degreeDescriptions[slug]?.[degreeSlug] || 'Information coming soon.';
  
  const { units, loaded } = useCatalogueUnits({ university: slug, degree: degreeSlug });
  
  // State
  const [searchQuery, setSearchQuery] = useState('');
  // Links like ?major=Finance preselect a major. Read after load so the page itself
  // can be cached once for every major.
  useEffect(() => {
    setSearchQuery(new URLSearchParams(window.location.search).get('major') ?? '');
  }, [degreeSlug]);
  const [sortField, setSortField] = useState<'reviews' | 'rating' | 'resources' | ''>('reviews');
  const [sortDir, setSortDir] = useState<'desc' | 'asc' | ''>('desc');
  const [visibleCount, setVisibleCount] = useState(6);
  const unitsGridRef = useRef<HTMLDivElement>(null);
  
  
  // Review and resource numbers come from the server (stored totals, refreshed each minute).
  const stat = (code: string) => unitStats[code];
  const unitReviewCounts = Object.fromEntries(Object.entries(unitStats).map(([c, v]) => [c, v.count]));
  const unitRatings = Object.fromEntries(Object.entries(unitStats).map(([c, v]) => [c, v.avgRating]));
  const unitResourceCounts = Object.fromEntries(Object.entries(unitStats).map(([c, v]) => [c, v.resources]));

  // Sort units based on selected sort field and direction
  const sortedUnits = [...units].sort((a, b) => {
    if (!sortField) {
      return a.code.localeCompare(b.code);
    }
    let diff = 0;
    if (sortField === 'reviews') {
      diff = (unitReviewCounts[b.code] || 0) - (unitReviewCounts[a.code] || 0);
    } else if (sortField === 'rating') {
      // Units without reviews have no rating: keep them after rated units either way.
      const ra = unitReviewCounts[a.code] ? 1 : 0, rb = unitReviewCounts[b.code] ? 1 : 0;
      if (ra !== rb) return rb - ra;
      diff = (unitRatings[b.code] || 0) - (unitRatings[a.code] || 0);
    } else if (sortField === 'resources') {
      diff = (unitResourceCounts[b.code] || 0) - (unitResourceCounts[a.code] || 0);
    }
    if (diff === 0) return a.code.localeCompare(b.code);
    return sortDir === 'asc' ? -diff : diff;
  });
  
  // Filter units based on search query
  const filteredUnits = sortedUnits.filter(unit => 
    unit.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    unit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    unit.majors?.some(major => major.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  
  // Show only visible count unless searching (then show all)
  const displayLimit = searchQuery ? filteredUnits.length : visibleCount;
  const displayedUnits = filteredUnits.slice(0, displayLimit);

  const topicWord = degreeSlug === 'law' ? 'Topics' : 'Majors';
  const activeMajor = majors.find((m) => m.toLowerCase() === searchQuery.toLowerCase());

  // Hero highlights: this degree's most reviewed and best rated units, and its totals.
  const reviewTotal = units.reduce((n, u) => n + (unitReviewCounts[u.code] || 0), 0);
  const resourceTotal = units.reduce((n, u) => n + (unitResourceCounts[u.code] || 0), 0);
  const unitHref = (u: (typeof units)[number]) => `/university/${slug}/unit/${u.id}`;
  const mostReviewed = [...units].sort((a, b) => (unitReviewCounts[b.code] || 0) - (unitReviewCounts[a.code] || 0))[0];
  const bestRated = [...units]
    .filter((u) => (unitReviewCounts[u.code] || 0) > 0)
    .sort((a, b) => (unitRatings[b.code] || 0) - (unitRatings[a.code] || 0))[0];
  const highlights = [
    mostReviewed && unitReviewCounts[mostReviewed.code]
      ? { tone: 'reviews' as const, label: 'Most reviewed', value: mostReviewed.displayCode || mostReviewed.code, note: `${unitReviewCounts[mostReviewed.code]} reviews`, href: unitHref(mostReviewed) }
      : null,
    bestRated
      ? { tone: 'rating' as const, label: 'Best rated', value: bestRated.displayCode || bestRated.code, note: `${(unitRatings[bestRated.code] * 2).toFixed(1)} / 10`, href: unitHref(bestRated) }
      : null,
  ].filter((h): h is NonNullable<typeof h> => !!h);

  if (!university || !degreeName) {
    return (
      <main className="nd-page nd-narrow">
        <h1>Degree not found</h1>
        <p className="nd-lede">
          The degree “{degreeSlug}” does not exist for {university?.name || slug}.
        </p>
        <Link className="nd-primary" href={`/university/${slug}`}>Back to university</Link>
      </main>
    );
  }

  return (
    <main className="nd-page uni-page">
      <nav aria-label="Breadcrumb" className="unit-crumbs">
        <Link href="/universities">Universities</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/university/${slug}`}>{university.name}</Link>
        <span aria-hidden="true">/</span>
        <span>{degreeName}</span>
      </nav>

      <UniversityHero
        slug={slug}
        name={university.name}
        profile={universityProfiles[slug]}
        showLinks={false}
        backHref={`/university/${slug}`}
        backLabel={university.name}
        title={degreeName}
        description={description === 'Information coming soon.' ? undefined : description}
        variant="degree"
        highlights={highlights}
        stats={[
          ['Units', unitCount],
          [topicWord, majors.length],
          ['Reviews', reviewTotal],
          ['Resources', resourceTotal],
        ]}
      />

      {majors.length > 0 && (
        <section className="nd-panel degree-majors-card" aria-labelledby="majors-title">
          <div className="degree-majors-head">
            <h2 id="majors-title">
              {topicWord} in this degree <span className="saves-count">{majors.length}</span>
            </h2>
            <p>
              {activeMajor ? (
                <>
                  Showing units for <strong>{activeMajor}</strong> ·{' '}
                  <button type="button" onClick={() => setSearchQuery('')}>Clear</button>
                </>
              ) : (
                <>Pick a {degreeSlug === 'law' ? 'topic' : 'major'} to see its units</>
              )}
            </p>
          </div>
          <div className="degree-majors" role="group" aria-labelledby="majors-title" tabIndex={-1}>
            {majors.map((major) => (
              <button
                type="button"
                key={major}
                aria-pressed={activeMajor === major}
                onClick={() => setSearchQuery(activeMajor === major ? '' : major)}
              >
                {major}
              </button>
            ))}
          </div>
        </section>
      )}

      <AdUnit slot={AD_SLOTS.displayHorizontal} />

      <section aria-labelledby="degree-units-title">
        <div className="nd-heading">
          <h2 id="degree-units-title">Browse from {unitCount} {unitCount === 1 ? 'unit' : 'units'}</h2>
          {searchQuery && (
            <small>
              {displayedUnits.length} {displayedUnits.length === 1 ? 'result' : 'results'} found
              {displayedUnits.length === 0 && ' · try a different search term'}
            </small>
          )}
        </div>
        <div className="uni-controls">
          <label className="uni-search">
            <Search aria-hidden="true" size={16} />
            <input
              type="search"
              placeholder="Search by unit code, name, or major…"
              aria-label="Search units"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>
          <select aria-label="Sort units" value={sortField} onChange={(e) => setSortField(e.target.value as typeof sortField)}>
            <option value="">Sort by…</option>
            <option value="reviews">Most reviews</option>
            <option value="rating">Highest rating</option>
            <option value="resources">Most resources</option>
          </select>
          <select aria-label="Sort order" value={sortDir} onChange={(e) => setSortDir(e.target.value as typeof sortDir)}>
            <option value="">Order…</option>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        {unitCount === 0 ? (
          <p className="uni-empty">
            We haven’t added units for {degreeName} yet.{' '}
            <Link href="/contact?topic=suggest-unit">Tell us which units to add first</Link> and we’ll prioritise them.
          </p>
        ) : displayedUnits.length === 0 && searchQuery ? (
          <div className="nd-panel uni-empty">
            <p>No units match your search for “{searchQuery}”.</p>
            <button type="button" className="nd-primary" onClick={() => setSearchQuery('')}>Clear search</button>
          </div>
        ) : !loaded ? (
          <div className="uni-unit-grid" aria-busy="true">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="uni-skeleton" />)}
          </div>
        ) : (
          <>
            <div ref={unitsGridRef} className="uni-unit-grid">
              {displayedUnits.map((unit) => (
                <UnitCard
                  key={unit.id}
                  unit={unit}
                  universitySlug={slug}
                  reviewCount={unitReviewCounts[unit.code] || 0}
                  averageRating={unitRatings[unit.code] || 0}
                  academicsRating={stat(unit.code)?.academicsRating || 0}
                  studentExperienceRating={stat(unit.code)?.studentExperienceRating || 0}
                  resourceCount={unitResourceCounts[unit.code] || 0}
                />
              ))}
            </div>
            {!searchQuery && (
              <ShowMoreBar shown={displayedUnits.length} total={filteredUnits.length} onChange={setVisibleCount} />
            )}
          </>
        )}
      </section>
      <AdUnit slot={AD_SLOTS.multiplex} format="autorelaxed" className="mt-8" />
    </main>
  );
}
