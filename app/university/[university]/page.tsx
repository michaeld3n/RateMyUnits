'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';


import AdUnit from '@/components/AdUnit';
import { AD_SLOTS } from '@/lib/ads';
import UnitCard from '@/components/UnitCard';
import { useTheme } from '@/contexts/ThemeContext';
import { getAllUnitsSync } from '@/lib/units-data';
import { usydDegrees, usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaDegrees, uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { unswDegrees, unswMajorsByDegree } from '@/lib/data/unsw-units';
import { uwaDegrees, uwaMajorsByDegree } from '@/lib/data/uwa-units';
import { getReviewStats } from '@/lib/supabase';
import Link from 'next/link';
import { GraduationCap, Search } from 'lucide-react';
import UniversityHero from '@/components/nightdesk/UniversityHero';
import { universityProfiles } from '@/lib/university-profiles';
import { useBackground } from '@/contexts/BackgroundContext';

const degreeMapsByUni: Record<string, Record<string, string>> = {
  'usyd': usydDegrees,
  'uoa': uoaDegrees,
  'unsw': unswDegrees,
  'uwa': uwaDegrees
};

export default function UniversityPage({ params }: { params: Promise<{ university: string }> }) {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages } = useBackground();
  const router = useRouter();
  const { university } = use(params);
  
  // Load units synchronously
  const allUnits = getAllUnitsSync();
  const units = allUnits.filter(u => u.universitySlug === university);
  
  // Get degrees for this university
  const degreeMap = degreeMapsByUni[university] || {};
  const degrees = Object.entries(degreeMap).map(([slug, name]) => ({ slug, name }));
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<'reviews' | 'rating' | 'resources' | ''>('reviews');
  const [sortDir, setSortDir] = useState<'desc' | 'asc' | ''>('desc');
  const [unitReviewCounts, setUnitReviewCounts] = useState<Record<string, { 
    count: number; 
    avgRating: number;
    academicsRating: number;
    studentExperienceRating: number;
  }>>({});
  const [unitResourceCounts, setUnitResourceCounts] = useState<Record<string, number>>({});
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);
  const [statsLoadedCount, setStatsLoadedCount] = useState(0);
  
  // Fetch review counts with smart batching for performance
  useEffect(() => {
    const fetchReviewCounts = async () => {
      if (units.length === 0) {
        return;
      }

      setIsLoadingStats(true);
      try {
        // Load ALL units on initial load to ensure proper sorting
        // The API is fast enough to handle 200+ units (~500ms)
        // This ensures units with reviews always appear correctly
        const unitCodes = units.map(u => u.code);
        
        const response = await fetch('/api/reviews/stats/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          body: JSON.stringify({ unitCodes })
        });

        if (response.ok) {
          const stats = await response.json();
          // Convert to the format we need
          const counts: Record<string, { 
            count: number; 
            avgRating: number;
            academicsRating: number;
            studentExperienceRating: number;
          }> = {};
          Object.entries(stats).forEach(([code, data]: [string, any]) => {
            counts[code] = {
              count: data.totalReviews || 0,
              avgRating: data.averageRating || 0,
              academicsRating: data.academicsRating || 0,
              studentExperienceRating: data.studentExperienceRating || 0
            };
          });
          setUnitReviewCounts(counts);
          setStatsLoadedCount(Object.keys(counts).length);
        }

        // Fetch resource counts per unit
        try {
          const resResponse = await fetch('/api/resources/stats/bulk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ universitySlug: university, unitCodes })
          });
          if (resResponse.ok) {
            const resCounts = await resResponse.json();
            setUnitResourceCounts(resCounts);
          }
        } catch (resErr) {
          console.error('Error fetching bulk resource counts:', resErr);
        }
      } catch (error) {
        console.error('Error fetching bulk review stats:', error);
      } finally {
        setIsLoadingStats(false);
      }
    };
    
    // Debounce search to avoid too many requests
    const timeoutId = setTimeout(() => {
      fetchReviewCounts();
    }, searchTerm ? 300 : 0);
    
    return () => clearTimeout(timeoutId);
  }, [units.length, searchTerm, visibleCount]);
  
  // Filter units by search
  const filteredUnits = units.filter(unit => {
    const matchesSearch = unit.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         unit.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });
  
  // Sort units based on selected sort field and direction
  const sortedUnits = [...filteredUnits].sort((a, b) => {
    if (!sortField) {
      // No sort selected: alphabetical by code
      return a.code.localeCompare(b.code);
    }

    let diff = 0;
    if (sortField === 'reviews') {
      diff = (unitReviewCounts[b.code]?.count || 0) - (unitReviewCounts[a.code]?.count || 0);
    } else if (sortField === 'rating') {
      diff = (unitReviewCounts[b.code]?.avgRating || 0) - (unitReviewCounts[a.code]?.avgRating || 0);
    } else if (sortField === 'resources') {
      diff = (unitResourceCounts[b.code] || 0) - (unitResourceCounts[a.code] || 0);
    }

    if (diff === 0) return a.code.localeCompare(b.code);
    // Default to descending when direction not selected
    return sortDir === 'asc' ? -diff : diff;
  });
  
  // Show only visible count unless searching (then show all)
  const displayLimit = searchTerm ? sortedUnits.length : visibleCount;
  const displayedUnits = sortedUnits.slice(0, displayLimit);

  // Calculate statistics per degree (memoized for performance)
  const majorMapsByUni: Record<string, Record<string, string[]>> = {
    'usyd': usydMajorsByDegree,
    'uoa': uoaMajorsByDegree,
    'unsw': unswMajorsByDegree,
    'uwa': uwaMajorsByDegree
  };
  const majorMap = majorMapsByUni[university] || {};
  
  // Optimize: Pre-calculate degree mappings instead of filtering on every render
  const degreeStats = degrees.map(degree => {
    const majorCount = (majorMap[degree.slug] || []).length;
    
    // Quick approximation: calculate review count only from loaded stats
    // This avoids iterating through all units multiple times
    let reviewCount = 0;
    let unitCount = 0;
    
    // Only count units we have stats for (more performant)
    const degreeMajors = majorMap[degree.slug] || [];
    units.forEach(unit => {
      const isInDegree = unit.faculty === degree.name || 
                        (unit.majors && unit.majors.some(major => degreeMajors.includes(major)));
      if (isInDegree) {
        unitCount++;
        reviewCount += (unitReviewCounts[unit.code]?.count || 0);
      }
    });
    
    return {
      ...degree,
      unitCount,
      reviewCount,
      majorCount
    };
  });

  // Calculate totals
  const totalUnits = units.length;
  const totalReviews = Object.values(unitReviewCounts).reduce((sum, data) => sum + data.count, 0);
  
  const uniInfo = universityProfiles[university];
  const universityName = uniInfo?.name || units[0]?.university || 'University';
  const sortLabel = sortField === 'reviews' ? 'most reviews' : sortField === 'rating' ? 'highest rating' : 'most resources';

  return (
    <main className="nd-page uni-page">
      <UniversityHero
        slug={university}
        name={universityName}
        profile={uniInfo}
        eyebrow={uniInfo?.country}
        description={uniInfo?.description}
        stats={[
          ['Established', uniInfo?.established ?? '—'],
          ['Students', uniInfo?.students ?? '—'],
          ['Supported units', units.length],
          ['Supported degrees', degrees.length],
        ]}
      />

      <section aria-labelledby="degrees-title">
        <div className="nd-heading">
          <h2 id="degrees-title">Supported degrees</h2>
          <small>{degrees.length} degrees available</small>
        </div>
        {degrees.length > 0 ? (
          <div className="uni-degree-grid">
            {degreeStats.map((degree) => (
              <Link key={degree.slug} href={`/university/${university}/degree/${degree.slug}`}>
                <GraduationCap aria-hidden="true" size={18} />
                <strong>{degree.name}</strong>
                <small>
                  {degree.majorCount} major{degree.majorCount !== 1 ? 's' : ''}/subject{degree.majorCount !== 1 ? 's' : ''}
                </small>
              </Link>
            ))}
          </div>
        ) : (
          <p>No degrees available for this university yet.</p>
        )}
      </section>

      <AdUnit slot={AD_SLOTS.displayHorizontal} />

      <section id="units" className="scroll-mt-24" aria-labelledby="units-title">
        <div className="nd-heading">
          <h2 id="units-title">Units &amp; reviews</h2>
          <small>
            {searchTerm
              ? `Showing ${displayedUnits.length} of ${units.length} units`
              : visibleCount >= sortedUnits.length
                ? `Showing all ${sortedUnits.length} units`
                : `Showing top ${displayedUnits.length} of ${sortedUnits.length} units`}
            {sortField ? ` · Sorted by ${sortLabel} ${sortDir === 'asc' ? '↑' : '↓'}` : ''}
          </small>
        </div>
        <div className="uni-controls">
          <label className="uni-search">
            <Search aria-hidden="true" size={16} />
            <input
              type="search"
              placeholder="Search units by code or name…"
              aria-label="Search units"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
          <p>No units available for this university yet.</p>
        ) : isLoadingStats && Object.keys(unitReviewCounts).length === 0 ? (
          <div className="uni-unit-grid" aria-busy="true">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="uni-skeleton" />)}
          </div>
        ) : (
          <>
            {displayedUnits.length > 0 && (
              <div className="uni-unit-grid">
                {displayedUnits.map((unit) => {
                  const reviewData = unitReviewCounts[unit.code];
                  return (
                    <UnitCard
                      key={unit.id}
                      unit={unit}
                      universitySlug={university}
                      reviewCount={reviewData?.count || 0}
                      averageRating={reviewData?.avgRating || 0}
                      academicsRating={reviewData?.academicsRating || 0}
                      studentExperienceRating={reviewData?.studentExperienceRating || 0}
                      resourceCount={unitResourceCounts[unit.code] || 0}
                    />
                  );
                })}
              </div>
            )}
            {displayedUnits.length === 0 && searchTerm && (
              <p className="uni-empty">
                No units found matching “{searchTerm}”.{' '}
                <Link href="/contact?topic=suggest-unit">Request this unit</Link>
              </p>
            )}
            {!searchTerm && (visibleCount < sortedUnits.length || visibleCount > 6) && (
              <div className="uni-more">
                {visibleCount < sortedUnits.length && (
                  <button type="button" className="nd-primary" onClick={() => setVisibleCount((n) => n + 6)}>
                    Show more units
                  </button>
                )}
                {visibleCount > 6 && (
                  <button type="button" onClick={() => setVisibleCount((n) => Math.max(6, n - 6))}>
                    Show less
                  </button>
                )}
                <small>Showing {displayedUnits.length} of {sortedUnits.length} units</small>
              </div>
            )}
          </>
        )}
      </section>

      <section className="nd-panel uni-stats" aria-labelledby="uni-stats-title">
        <h2 id="uni-stats-title">University statistics</h2>
        <p>Unit and review breakdown by degree</p>
        <div className="uni-stat-grid">
          {degreeStats.map((stat) => (
            <div key={stat.slug}>
              <h3>{stat.name}</h3>
              <dl>
                <div><dt>Units</dt><dd>{stat.unitCount}</dd></div>
                <div><dt>Reviews</dt><dd>{stat.reviewCount}</dd></div>
              </dl>
            </div>
          ))}
        </div>
        <dl className="uni-totals" aria-label={`${universityName} totals`}>
          <div><dt>Total units</dt><dd>{totalUnits}</dd></div>
          <div><dt>Total reviews</dt><dd>{totalReviews}</dd></div>
        </dl>
      </section>
      <AdUnit slot="9606330226" />
    </main>
  );
}
