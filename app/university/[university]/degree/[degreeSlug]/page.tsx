'use client';

import { Search } from 'lucide-react';
import AdUnit from '@/components/AdUnit';
import { AD_SLOTS } from '@/lib/ads';
import UniversityHero from '@/components/nightdesk/UniversityHero';
import { universityProfiles } from '@/lib/university-profiles';
import { useState, useEffect, useRef } from 'react';


import UnitCard from '@/components/UnitCard';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';
import { getAllUnitsSync, Unit } from '@/lib/units-data';
import { usydDegrees, usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaDegrees, uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { unswDegrees, unswMajorsByDegree } from '@/lib/data/unsw-units';
import { uwaDegrees, uwaMajorsByDegree } from '@/lib/data/uwa-units';
import { getReviewStats } from '@/lib/supabase';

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
const degreeMapsByUni: Record<string, Record<string, string>> = {
  'usyd': usydDegrees,
  'uoa': uoaDegrees,
  'unsw': unswDegrees,
  'uwa': uwaDegrees
};

// Major maps by university
const majorMapsByUni: Record<string, Record<string, string[]>> = {
  'usyd': usydMajorsByDegree,
  'uoa': uoaMajorsByDegree,
  'unsw': unswMajorsByDegree,
  'uwa': uwaMajorsByDegree
};

// Degree descriptions - you can customize these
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

export default function DegreePage() {
  const params = useParams();
  const router = useRouter();
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages } = useBackground();
  const slug = params.university as string;
  const degreeSlug = params.degreeSlug as string;
  
  // Get university info
  const university = universities[slug];
  
  // Get degree info from actual data
  const degreeMap = degreeMapsByUni[slug];
  const degreeName = degreeMap?.[degreeSlug];
  const description = degreeDescriptions[slug]?.[degreeSlug] || 'Information coming soon.';
  
  // Get majors for this degree
  const majorMap = majorMapsByUni[slug];
  const majors = majorMap?.[degreeSlug] || [];
  
  // Get all units and filter by degree (units that have majors belonging to this degree)
  const allUnits = getAllUnitsSync();
  const units = allUnits.filter(unit => {
    if (unit.universitySlug !== slug) return false;
    if (!unit.majors || unit.majors.length === 0) return false;
    // Check if any of the unit's majors are in this degree's major list
    return unit.majors.some(unitMajor => majors.includes(unitMajor));
  });
  
  // State
  const majorQuery = useSearchParams().get('major') || '';
  const [searchQuery, setSearchQuery] = useState(majorQuery);
  useEffect(() => setSearchQuery(majorQuery), [majorQuery, degreeSlug]);
  const [sortField, setSortField] = useState<'reviews' | 'rating' | 'resources' | ''>('reviews');
  const [sortDir, setSortDir] = useState<'desc' | 'asc' | ''>('desc');
  const [majorsExpanded, setMajorsExpanded] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const [unitReviewCounts, setUnitReviewCounts] = useState<Record<string, number>>({});
  const [unitRatings, setUnitRatings] = useState<Record<string, number>>({});
  const [unitAcademicsRatings, setUnitAcademicsRatings] = useState<Record<string, number>>({});
  const [unitExperienceRatings, setUnitExperienceRatings] = useState<Record<string, number>>({});
  const [unitResourceCounts, setUnitResourceCounts] = useState<Record<string, number>>({});
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [statsLoadedCount, setStatsLoadedCount] = useState(0);
  const [showMajorsButton, setShowMajorsButton] = useState(false);
  const majorsContainerRef = useRef<HTMLDivElement>(null);
  const unitsGridRef = useRef<HTMLDivElement>(null);
  
  // Check if majors container exceeds 2 rows
  useEffect(() => {
    const checkMajorsHeight = () => {
      if (majorsContainerRef.current) {
        const containerHeight = majorsContainerRef.current.scrollHeight;
        // Assuming each row is roughly 52px (40px button + 8px gap + 4px padding)
        // 2 rows = ~104px
        setShowMajorsButton(containerHeight > 104);
      }
    };
    
    // Check on mount and when majors change
    checkMajorsHeight();
    window.addEventListener('resize', checkMajorsHeight);
    
    return () => window.removeEventListener('resize', checkMajorsHeight);
  }, [majors]);
  
  // Load review counts and ratings with smart batching (optimized)
  useEffect(() => {
    const loadReviewStats = async () => {
      if (units.length === 0) {
        return;
      }

      setIsLoadingStats(true);
      try {
        // Load all units to ensure proper sorting by review count
        // Degree pages typically have fewer units (<100), so this is fast
        const unitCodes = units.map(u => u.code);
        
        const response = await fetch('/api/reviews/stats/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ unitCodes })
        });

        if (response.ok) {
          const stats = await response.json();
          const counts: Record<string, number> = {};
          const ratings: Record<string, number> = {};
          const academicsRatings: Record<string, number> = {};
          const experienceRatings: Record<string, number> = {};
          
          units.forEach(unit => {
            const unitStats = stats[unit.code];
            counts[unit.code] = unitStats?.totalReviews || 0;
            ratings[unit.code] = unitStats?.averageRating || 0;
            academicsRatings[unit.code] = unitStats?.academicsRating || 0;
            experienceRatings[unit.code] = unitStats?.studentExperienceRating || 0;
          });
          
          setUnitReviewCounts(counts);
          setUnitRatings(ratings);
          setUnitAcademicsRatings(academicsRatings);
          setUnitExperienceRatings(experienceRatings);
          setStatsLoadedCount(Object.keys(counts).length);

          // Fetch resource counts
          try {
            const resResponse = await fetch('/api/resources/stats/bulk', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ universitySlug: slug, unitCodes })
            });
            if (resResponse.ok) {
              const resCounts = await resResponse.json();
              setUnitResourceCounts(resCounts);
            }
          } catch (resErr) {
            console.error('Error fetching bulk resource counts:', resErr);
          }
        }
      } catch (error) {
        console.error('Error fetching bulk review stats:', error);
      } finally {
        setIsLoadingStats(false);
      }
    };
    
    // Debounce search to avoid too many requests
    const timeoutId = setTimeout(() => {
      loadReviewStats();
    }, searchQuery ? 300 : 0);
    
    return () => clearTimeout(timeoutId);
  }, [units.length, searchQuery, visibleCount]);
  
  // Sort units based on selected sort field and direction
  const sortedUnits = [...units].sort((a, b) => {
    if (!sortField) {
      return a.code.localeCompare(b.code);
    }
    let diff = 0;
    if (sortField === 'reviews') {
      diff = (unitReviewCounts[b.code] || 0) - (unitReviewCounts[a.code] || 0);
    } else if (sortField === 'rating') {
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
        description={description}
        stats={[
          ['Level', 'Undergraduate'],
          ['Units', units.length],
          [topicWord, majors.length],
        ]}
      />

      {majors.length > 0 && (
        <section className="nd-panel" aria-labelledby="majors-title">
          <h2 id="majors-title" style={{ marginTop: 0 }}>{topicWord} in this degree</h2>
          <p>Select a {degreeSlug === 'law' ? 'topic' : 'major'} to filter units</p>
          <div
            ref={majorsContainerRef}
            className="degree-majors"
            style={{ maxHeight: majorsExpanded ? 'none' : '104px', overflow: 'hidden', transition: 'max-height 0.3s ease-in-out' }}
          >
            {majors.map((major) => (
              <button
                key={major}
                type="button"
                aria-pressed={searchQuery.toLowerCase() === major.toLowerCase()}
                onClick={() => setSearchQuery(searchQuery.toLowerCase() === major.toLowerCase() ? '' : major)}
              >
                {major}
              </button>
            ))}
          </div>
          {showMajorsButton && (
            <button type="button" className="degree-majors-toggle" onClick={() => setMajorsExpanded(!majorsExpanded)}>
              {majorsExpanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </section>
      )}

      <AdUnit slot={AD_SLOTS.displayHorizontal} />

      <section aria-labelledby="degree-units-title">
        <div className="nd-heading">
          <h2 id="degree-units-title">Browse from {units.length} {units.length === 1 ? 'unit' : 'units'}</h2>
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

        {units.length === 0 ? (
          <p className="uni-empty">No units available yet for this degree. Check back soon!</p>
        ) : displayedUnits.length === 0 && searchQuery ? (
          <div className="nd-panel uni-empty">
            <p>No units match your search for “{searchQuery}”.</p>
            <button type="button" className="nd-primary" onClick={() => setSearchQuery('')}>Clear search</button>
          </div>
        ) : isLoadingStats && Object.keys(unitReviewCounts).length === 0 ? (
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
                  academicsRating={unitAcademicsRatings[unit.code] || 0}
                  studentExperienceRating={unitExperienceRatings[unit.code] || 0}
                  resourceCount={unitResourceCounts[unit.code] || 0}
                />
              ))}
            </div>
            {!searchQuery && filteredUnits.length > 6 && (
              <div className="uni-more">
                {visibleCount < filteredUnits.length && visibleCount >= 6 && (
                  <button type="button" className="nd-primary" onClick={() => setVisibleCount((n) => n + 6)}>
                    Show more units
                  </button>
                )}
                {visibleCount === 6 && filteredUnits.length > 6 && (
                  <button type="button" onClick={() => setVisibleCount(filteredUnits.length)}>Show all units</button>
                )}
                {visibleCount > 6 && (
                  <button type="button" onClick={() => setVisibleCount((n) => Math.max(6, n - 6))}>Show less</button>
                )}
                <small>Showing {displayedUnits.length} of {filteredUnits.length} units</small>
              </div>
            )}
          </>
        )}
      </section>
      <AdUnit slot={AD_SLOTS.multiplex} format="autorelaxed" className="mt-8" />
    </main>
  );
}
