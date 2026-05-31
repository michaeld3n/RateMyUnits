'use client';

import { useState, useEffect, useRef } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import UnitCard from '@/components/UnitCard';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<'reviews' | 'rating' | 'resources' | ''>('reviews');
  const [sortDir, setSortDir] = useState<'desc' | 'asc' | ''>('desc');
  const [majorsExpanded, setMajorsExpanded] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const [unitReviewCounts, setUnitReviewCounts] = useState<Record<string, number>>({});
  const [unitRatings, setUnitRatings] = useState<Record<string, number>>({});
  const [unitAcademicsRatings, setUnitAcademicsRatings] = useState<Record<string, number>>({});
  const [unitExperienceRatings, setUnitExperienceRatings] = useState<Record<string, number>>({});
  const [unitResourceCounts, setUnitResourceCounts] = useState<Record<string, number>>({});
  const [isLoadingStats, setIsLoadingStats] = useState(false);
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

  // Check if degree exists
  if (!university || !degreeName) {
    return (
      <div className={`min-h-screen relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        {/* Full Page Cycling Background - REMOVED */}
        
        <div className="relative z-10">
          <Header />
          <main className="pt-28 pb-16">
            <div className="max-w-7xl mx-auto px-6 text-center">
              <h1 className={`text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Degree Not Found</h1>
              <p className={`mt-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                The degree &quot;{degreeSlug}&quot; does not exist for {university?.name || slug}.
              </p>
              <Link href={`/university/${slug}`} className="text-blue-600 hover:text-blue-700 mt-4 inline-block">
                ← Back to University
              </Link>
            </div>
          </main>
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
      {/* Full Page Cycling Background - REMOVED */}
      
      <Header />

      <main className="pt-20 md:pt-28 pb-10 md:pb-16 relative z-10">
        <div className="max-w-7xl mx-auto px-3 md:px-6">
        {/* Breadcrumb */}
        <div className="mb-4 md:mb-8 flex items-center gap-1.5 md:gap-2 text-sm overflow-x-auto whitespace-nowrap">
          <Link href="/universities" className={`hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
            Universities
          </Link>
          <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
          <Link href={`/university/${slug}`} className={`hover:underline truncate ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
            {university.name}
          </Link>
          <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
          <span className={`truncate ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{degreeName}</span>
        </div>

        {/* Degree Info Card */}
        <div className={`rounded-xl md:rounded-2xl overflow-hidden border shadow-xl mb-6 md:mb-12 ${
          theme === 'dark' 
            ? 'bg-slate-800 border-slate-700' 
            : 'bg-white border-gray-200'
        }`}>
          {/* Header with University Logo Background */}
          <div className="relative h-32 md:h-56 overflow-hidden">
            {/* Background - University Logo */}
            <div className="absolute inset-0">
              <img
                src={university.logo}
                alt={`${university.name} logo`}
                className="w-full h-full object-cover opacity-10 scale-150 blur-[2px]"
              />
            </div>
            
            {/* Dark Overlay */}
            <div className={`absolute inset-0 ${
              theme === 'dark'
                ? 'bg-black/50'
                : 'bg-black/30'
            }`} />
            
            {/* Content Container */}
            <div className="absolute inset-0 flex items-center px-3 md:px-8">
              <div className="flex items-center gap-2 md:gap-6 w-full">
                {/* University Logo on Left */}
                <Link href={`/university/${slug}`} className="flex-shrink-0">
                  <div className="w-14 h-14 md:w-28 md:h-28 rounded-lg md:rounded-xl shadow-2xl overflow-hidden hover:opacity-80 transition-opacity">
                    <img
                      src={university.logo}
                      alt={`${university.name} logo`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </Link>

                {/* Degree Information on Right */}
                <div className="flex-1 min-w-0">
                  <h1 className="text-base md:text-4xl font-bold mb-1 md:mb-2 text-white drop-shadow-lg truncate">
                    {degreeName}
                  </h1>
                  <p className="text-sm md:text-base text-white/90 mb-1 md:mb-2 truncate">
                    {university.name}
                  </p>
                  <div className="flex items-center gap-1.5 md:gap-3 text-sm flex-wrap">
                    <span className="px-2 md:px-3 py-0.5 md:py-1 rounded-full font-semibold bg-white/20 text-white backdrop-blur-sm whitespace-nowrap">
                      Undergraduate
                    </span>
                    <span className="text-white/90 whitespace-nowrap">
                      {units.length} Units
                    </span>
                    <span className="hidden md:inline text-white/90">
                      • {majors.length} {degreeSlug === 'law' ? 'Topics' : 'Majors'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="p-3 md:p-8">
            <p className={`text-xs md:text-base leading-relaxed line-clamp-2 md:line-clamp-none ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              {description}
            </p>
          </div>
        </div>

        {/* Majors Section */}
        {majors.length > 0 && (
          <div className={`mb-4 md:mb-12 rounded-lg md:rounded-2xl overflow-hidden border shadow-md md:shadow-xl ${
            theme === 'dark' 
              ? 'bg-slate-800 border-slate-700' 
              : 'bg-white border-gray-200'
          }`}>
            <div className="p-2 md:p-8">
              <h2 className={`text-xs md:text-2xl font-bold mb-1 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {degreeSlug === 'law' ? 'Topics in this Degree' : 'Majors in this Degree'}
              </h2>
              <p className={`text-xs md:text-sm mb-1.5 md:mb-6 leading-tight md:leading-normal ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {degreeSlug === 'law' 
                  ? 'Click on a topic to filter units'
                  : 'Click on a major to filter units'
                }
              </p>
              <div 
                ref={majorsContainerRef}
                className="flex flex-wrap gap-0.5 md:gap-2"
                style={{
                  maxHeight: majorsExpanded ? 'none' : '104px',
                  overflow: 'hidden',
                  transition: 'max-height 0.3s ease-in-out'
                }}
              >
                {majors.map((major, index) => (
                  <button
                    key={index}
                    onClick={() => setSearchQuery(major)}
                    className={`px-1.5 md:px-4 py-0.5 md:py-2 rounded-full text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                      searchQuery.toLowerCase() === major.toLowerCase()
                        ? theme === 'dark' 
                          ? 'bg-teal-600 text-white hover:bg-teal-500' 
                          : 'bg-teal-600 text-white hover:bg-teal-700'
                        : theme === 'dark' 
                          ? 'bg-teal-900 text-teal-200 hover:bg-teal-800' 
                          : 'bg-teal-100 text-teal-700 hover:bg-teal-200'
                    }`}
                  >
                    {major}
                  </button>
                ))}
              </div>
              {showMajorsButton && (
                <div className="flex justify-center">
                  <button
                    onClick={() => setMajorsExpanded(!majorsExpanded)}
                    className={`mt-1.5 md:mt-4 px-2.5 md:px-6 py-0.5 md:py-2 rounded-md md:rounded-lg text-sm font-semibold cursor-pointer ${
                      theme === 'dark' 
                        ? 'bg-slate-800 text-blue-400 hover:bg-slate-700 hover:text-blue-300' 
                        : 'bg-gray-100 text-blue-600 hover:bg-gray-200 hover:text-blue-700'
                    } transition-all`}
                  >
                    {majorsExpanded ? 'Show Less' : 'Show More'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Search Section */}
        <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-xl md:rounded-3xl shadow-2xl p-4 md:p-8 mb-6 md:mb-12`}>
          <h2 className={`text-base md:text-2xl font-bold mb-3 md:mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Browse from {units.length} {units.length === 1 ? 'unit' : 'units'}
          </h2>

          {/* Search + Sort row */}
          <div className="flex flex-wrap gap-2 md:gap-3 items-center mb-4 md:mb-6">
            {/* Search input */}
            <div className="relative flex-1 min-w-[160px] max-w-xs">
              <input
                type="text"
                placeholder="Search by unit code, name, or major..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-lg border-2 text-xs md:text-sm transition-all ${
                  theme === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-500 focus:border-blue-500'
                    : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500'
                } focus:outline-none focus:ring-2 ${
                  theme === 'dark' ? 'focus:ring-blue-500/20' : 'focus:ring-blue-100'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  ✕
                </button>
              )}
            </div>

            {/* Sort by field */}
            <div className="relative shrink-0">
              <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value as typeof sortField)}
                className={`appearance-none w-[170px] pl-3 pr-8 py-2.5 rounded-lg border-2 text-sm cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                    : 'bg-white border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                } outline-none transition-all`}
              >
                <option value="">Sort by...</option>
                <option value="reviews">👍 Most Reviews</option>
                <option value="rating">⭐ Highest Rating</option>
                <option value="resources">📁 Most Resources</option>
              </select>
              <svg className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Sort direction */}
            <div className="relative shrink-0">
              <select
                value={sortDir}
                onChange={(e) => setSortDir(e.target.value as typeof sortDir)}
                className={`appearance-none w-[150px] pl-3 pr-8 py-2.5 rounded-lg border-2 text-sm cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                    : 'bg-white border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                } outline-none transition-all`}
              >
                <option value="">Order...</option>
                <option value="desc">↓ Descending</option>
                <option value="asc">↑ Ascending</option>
              </select>
              <svg className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Search Results Count */}
          {searchQuery && (
            <div className="mb-3 md:mb-4">
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {displayedUnits.length} {displayedUnits.length === 1 ? 'result' : 'results'} found
                {displayedUnits.length === 0 && ' - try a different search term'}
              </p>
            </div>
          )}
          
          {units.length === 0 ? (
            <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-xl md:rounded-2xl p-6 md:p-12 text-center`}>
              <p className={`text-sm md:text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                No units available yet for this degree. Check back soon!
              </p>
            </div>
          ) : displayedUnits.length === 0 && searchQuery ? (
            <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-xl md:rounded-2xl p-6 md:p-12 text-center`}>
              <p className={`text-sm md:text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mb-3 md:mb-4`}>
                No units match your search for &quot;{searchQuery}&quot;
              </p>
              <button
                onClick={() => setSearchQuery('')}
                className={`px-4 md:px-6 py-2 rounded-lg text-xs md:text-base font-semibold ${
                  theme === 'dark'
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                Clear Search
              </button>
            </div>
          ) : isLoadingStats && Object.keys(unitReviewCounts).length === 0 ? (
            /* Loading Skeleton - Show while fetching review stats */
            <div className="grid grid-cols-2 md:grid-cols-2 gap-2 md:gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div
                  key={i}
                  className={`p-4 md:p-6 rounded-lg border animate-pulse ${
                    theme === 'dark'
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className={`h-5 md:h-6 rounded mb-2 md:mb-3 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`} />
                  <div className={`h-3 md:h-4 rounded mb-1.5 md:mb-2 w-3/4 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`} />
                  <div className={`h-3 md:h-4 rounded w-1/2 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`} />
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Units Grid */}
              <div ref={unitsGridRef} className="grid grid-cols-2 md:grid-cols-2 gap-2 md:gap-6">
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

              {/* Show More / Show All / Show Less buttons */}
              {!searchQuery && filteredUnits.length > 6 && (
                <div className="text-center mt-6 md:mt-8">
                  <div className="flex gap-2 md:gap-4 justify-center flex-wrap">
                    {/* Show More Button (adds 6 units) - only if not showing all */}
                    {visibleCount < filteredUnits.length && visibleCount >= 6 && (
                      <button
                        onClick={() => setVisibleCount(prev => prev + 6)}
                        className={`px-4 md:px-6 py-2 md:py-3 rounded-lg text-xs md:text-base font-medium transition-all cursor-pointer ${
                          theme === 'dark'
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        Show More Units
                      </button>
                    )}
                    
                    {/* Show All Button - only show initially (when at 6 units) */}
                    {visibleCount === 6 && filteredUnits.length > 6 && (
                      <button
                        onClick={() => setVisibleCount(filteredUnits.length)}
                        className={`px-4 md:px-6 py-2 md:py-3 rounded-lg text-xs md:text-base font-medium transition-all cursor-pointer ${
                          theme === 'dark'
                            ? 'bg-slate-700 hover:bg-slate-600 text-white'
                            : 'bg-gray-600 hover:bg-gray-700 text-white'
                        }`}
                      >
                        Show All Units
                      </button>
                    )}
                    
                    {/* Show Less Units Button - only after expanding */}
                    {visibleCount > 6 && (
                      <button
                        onClick={() => setVisibleCount(prev => Math.max(6, prev - 6))}
                        className={`px-4 md:px-6 py-2 md:py-3 rounded-lg text-xs md:text-base font-medium transition-all cursor-pointer ${
                          theme === 'dark'
                            ? 'bg-slate-700 hover:bg-slate-600 text-white'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                        }`}
                      >
                        Show Less Units
                      </button>
                    )}
                  </div>
                  <p className={`text-sm mt-2 md:mt-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Showing {displayedUnits.length} of {filteredUnits.length} units
                  </p>
                </div>
              )}
            </>
          )}
        </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
