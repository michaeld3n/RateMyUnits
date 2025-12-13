'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { getAllUnitsSync, Unit } from '@/lib/units-data';
import { usydDegrees, usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaDegrees, uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { unswDegrees, unswMajorsByDegree } from '@/lib/data/unsw-units';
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
  }
};

// Degree data maps by university
const degreeMapsByUni: Record<string, Record<string, string>> = {
  'usyd': usydDegrees,
  'uoa': uoaDegrees,
  'unsw': unswDegrees
};

// Major maps by university
const majorMapsByUni: Record<string, Record<string, string[]>> = {
  'usyd': usydMajorsByDegree,
  'uoa': uoaMajorsByDegree,
  'unsw': unswMajorsByDegree
};

// Degree descriptions - you can customize these
const degreeDescriptions: Record<string, Record<string, string>> = {
  usyd: {
    'business': 'Sydney Business School • Established 1920 • Ranked #1 in Australia, #41 globally (QS Business & Management 2024) • 14,000+ students',
    'science': 'Faculty of Science • Established 1882 • Ranked #19 globally for Natural Sciences (QS 2024) • 9,000+ students',
    'engineering': 'Faculty of Engineering • Established 1883 • Ranked #1 in Australia, #40 globally (QS Engineering 2024) • 7,500+ students',
    'law': 'Sydney Law School • Established 1855 (oldest in Australia) • Ranked #13 globally (QS Law 2024) • 3,500+ students',
    'arts-social-sciences': 'Faculty of Arts and Social Sciences • Established 1852 • Ranked #4 globally for Arts & Humanities (QS 2024) • Over 8,000 students enrolled',
    'architecture-design-planning': 'Sydney School of Architecture, Design and Planning • Established 1919 • Ranked #15 globally (QS Architecture 2024) • 2,000+ students',
    'music': 'Sydney Conservatorium of Music • Established 1915 • Ranked #17 globally (QS Performing Arts 2024) • 1,200+ students',
    'medicine-health': 'Sydney Medical School & Faculty of Health Sciences • Medical School established 1856 • Ranked #18 globally (QS Medicine 2024) • 7,000+ students'
  },
  uoa: {
    'engineering': 'Faculty of Engineering • Established 1883 • Ranked #68 globally (QS Engineering 2024) • 5,000+ students',
    'commerce': 'Business School • Established 1963 • Ranked #51 globally (QS Business 2024) • 9,000+ students',
    'arts-social-sciences': 'Faculty of Arts • Established 1883 • Ranked #29 globally for Arts & Humanities (QS 2024) • 7,000+ students',
    'science': 'Faculty of Science • Established 1883 • Ranked #48 globally for Natural Sciences (QS 2024) • 6,500+ students',
    'law': 'Faculty of Law • Established 1883 • Ranked #29 globally (QS Law 2024) • 2,500+ students',
    'medicine-health': 'Faculty of Medical & Health Sciences • Established 1968 • Ranked #31 globally (QS Medicine 2024) • 5,500+ students'
  },
  unsw: {
    'engineering': 'Faculty of Engineering • Established 1949 • Ranked #33 globally (QS Engineering 2024) • 13,000+ students',
    'commerce': 'UNSW Business School • Established 1959 • Ranked #26 globally (QS Business 2024) • 15,000+ students',
    'science': 'Faculty of Science • Established 1949 • Ranked #27 globally for Natural Sciences (QS 2024) • 8,000+ students',
    'arts-social-sciences': 'Faculty of Arts, Design & Architecture • Established 1960 • Ranked #44 globally for Arts & Humanities (QS 2024) • 6,000+ students',
    'law': 'UNSW Law & Justice • Established 1971 • Ranked #14 globally (QS Law 2024) • 3,000+ students',
    'medicine-health': 'Faculty of Medicine & Health • Established 2020 (merger) • Ranked #45 globally (QS Medicine 2024) • 6,000+ students'
  }
};

export default function DegreePage() {
  const params = useParams();
  const router = useRouter();
  const { theme } = useTheme();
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
  const [majorsExpanded, setMajorsExpanded] = useState(false);
  const [unitsExpanded, setUnitsExpanded] = useState(false);
  const [unitReviewCounts, setUnitReviewCounts] = useState<Record<string, number>>({});
  
  // Load review counts
  useEffect(() => {
    const loadReviewCounts = async () => {
      const counts: Record<string, number> = {};
      for (const unit of units) {
        try {
          const stats = await getReviewStats(unit.id);
          counts[unit.id] = stats?.totalReviews || 0;
        } catch (error) {
          counts[unit.id] = 0;
        }
      }
      setUnitReviewCounts(counts);
    };
    
    if (units.length > 0) {
      loadReviewCounts();
    }
  }, [units]);
  
  // Sort units by reviews, then by code
  const sortedUnits = [...units].sort((a, b) => {
    const aReviews = unitReviewCounts[a.id] || 0;
    const bReviews = unitReviewCounts[b.id] || 0;
    if (bReviews !== aReviews) {
      return bReviews - aReviews;
    }
    return a.code.localeCompare(b.code);
  });
  
  // Filter units based on search query
  const filteredUnits = sortedUnits.filter(unit => 
    unit.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    unit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    unit.majors?.some(major => major.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  
  // Show only 4 units (2 rows) when collapsed, unless searching
  const displayedUnits = searchQuery ? filteredUnits : (unitsExpanded ? filteredUnits : filteredUnits.slice(0, 4));

  // Check if degree exists
  if (!university || !degreeName) {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
        <Header />
        <main className="pt-32 pb-16">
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
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
      <Header />
      <main className="pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          {/* Breadcrumb */}
          <div className="mb-8 flex items-center gap-2 text-sm">
            <Link href="/universities" className={`hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              Universities
            </Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link href={`/university/${slug}`} className={`hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              {university.name}
            </Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>{degreeName}</span>
          </div>

          {/* Degree Info Card */}
          <div className={`rounded-2xl overflow-hidden border shadow-xl mb-12 ${
            theme === 'dark' 
              ? 'bg-slate-800 border-slate-700' 
              : 'bg-white border-gray-200'
          }`}>
            {/* Header with University Logo Background */}
            <div className="relative h-56 overflow-hidden">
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
              <div className="absolute inset-0 flex items-center px-8">
                <div className="flex items-center gap-6">
                  {/* University Logo on Left */}
                  <Link href={`/university/${slug}`} className="flex-shrink-0">
                    <div className="w-28 h-28 rounded-xl shadow-2xl overflow-hidden hover:opacity-80 transition-opacity">
                      <img
                        src={university.logo}
                        alt={`${university.name} logo`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </Link>

                  {/* Degree Information on Right */}
                  <div className="flex-1">
                    <h1 className="text-4xl font-bold mb-2 text-white drop-shadow-lg">
                      {degreeName}
                    </h1>
                    <p className="text-base text-white/90 mb-2">
                      {university.name}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full text-sm font-semibold bg-white/20 text-white backdrop-blur-sm">
                        Undergraduate
                      </span>
                      <span className="text-sm text-white/90">
                        {units.length} Units
                      </span>
                      <span className="text-sm text-white/90">
                        • {majors.length} {degreeSlug === 'law' ? 'Topics' : 'Majors'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description Section */}
            <div className="p-8">
              <p className={`text-base leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                {description}
              </p>
            </div>
          </div>

          {/* Majors Section */}
          {majors.length > 0 && (
            <div className={`mb-12 rounded-2xl overflow-hidden border shadow-xl ${
              theme === 'dark' 
                ? 'bg-slate-800 border-slate-700' 
                : 'bg-white border-gray-200'
            }`}>
              <div className="p-8">
                <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {degreeSlug === 'law' ? 'Topics in this Degree' : 'Majors in this Degree'}
                </h2>
                <p className={`text-sm mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {degreeSlug === 'law' 
                    ? 'Law degrees do not have formal majors. Click on a topic below to filter units by focus area, or search for a topic in the search bar'
                    : 'Click on a major below to filter units, or search for a major name in the search bar'
                  }
                </p>
                <div 
                  className="flex flex-wrap gap-2"
                  style={{
                    maxHeight: majorsExpanded ? 'none' : '105px',
                    overflow: 'hidden',
                    transition: 'max-height 0.3s ease-in-out'
                  }}
                >
                  {majors.map((major, index) => (
                    <button
                      key={index}
                      onClick={() => setSearchQuery(major)}
                      className={`px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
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
                {majors.length > 15 && (
                  <div className="flex justify-center">
                    <button
                      onClick={() => setMajorsExpanded(!majorsExpanded)}
                      className={`mt-4 px-6 py-2 rounded-lg text-sm font-semibold cursor-pointer flex items-center gap-2 ${
                        theme === 'dark' 
                          ? 'bg-slate-800 text-blue-400 hover:bg-slate-700 hover:text-blue-300' 
                          : 'bg-gray-100 text-blue-600 hover:bg-gray-200 hover:text-blue-700'
                      } transition-all`}
                    >
                      {majorsExpanded ? (
                        <>
                          <span>Show Less</span>
                          <span className="text-lg">⬆️</span>
                        </>
                      ) : (
                        <>
                          <span>Show More</span>
                          <span className="text-lg">⬇️</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Search Section */}
          <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-3xl shadow-2xl p-8 mb-12`}>
            <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Browse from {units.length} {units.length === 1 ? 'unit' : 'units'}
            </h2>
            <div className="relative mb-8">
              <input
                type="text"
                placeholder="Search by unit code, name, or major..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full px-6 py-4 rounded-xl border-2 transition-all ${
                  theme === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-500 focus:border-blue-500'
                    : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500'
                } focus:outline-none focus:ring-4 ${
                  theme === 'dark' ? 'focus:ring-blue-500/20' : 'focus:ring-blue-100'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className={`absolute right-4 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Clear
                </button>
              )}
            </div>

            {/* Search Results Count */}
            {searchQuery && (
              <div className="mb-4">
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {displayedUnits.length} {displayedUnits.length === 1 ? 'result' : 'results'} found
                  {displayedUnits.length === 0 && ' - try a different search term'}
                </p>
              </div>
            )}
            
            {units.length === 0 ? (
              <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-2xl p-12 text-center`}>
                <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  No units available yet for this degree. Check back soon!
                </p>
              </div>
            ) : displayedUnits.length === 0 ? (
              <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-2xl p-12 text-center`}>
                <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                  No units match your search for &quot;{searchQuery}&quot;
                </p>
                <button
                  onClick={() => setSearchQuery('')}
                  className={`px-6 py-2 rounded-lg font-semibold ${
                    theme === 'dark'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <>
                {/* Units Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {displayedUnits.map((unit) => (
                    <Link
                      key={unit.id}
                      href={`/university/${slug}/unit/${unit.id}`}
                      className={`p-6 rounded-xl border-2 transition-all hover:shadow-lg hover:scale-[1.02] ${
                        theme === 'dark'
                          ? 'bg-slate-800 border-slate-700 hover:border-blue-500'
                          : 'bg-white border-gray-200 hover:border-blue-500'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {unit.code}
                          </h3>
                          <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {unit.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {unitReviewCounts[unit.id] || 0} {unitReviewCounts[unit.id] === 1 ? 'review' : 'reviews'}
                          </div>
                        </div>
                      </div>
                      
                      {/* Majors */}
                      {unit.majors && unit.majors.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {unit.majors.slice(0, 3).map((major, idx) => (
                            <span
                              key={idx}
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                theme === 'dark'
                                  ? 'bg-blue-900 text-blue-200'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {major}
                            </span>
                          ))}
                          {unit.majors.length > 3 && (
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              theme === 'dark' ? 'bg-slate-700 text-gray-300' : 'bg-gray-200 text-gray-700'
                            }`}>
                              +{unit.majors.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </Link>
                  ))}
                </div>

                {/* Show More/Less Button */}
                {!searchQuery && filteredUnits.length > 4 && (
                  <div className="flex justify-center mt-8">
                    <button
                      onClick={() => setUnitsExpanded(!unitsExpanded)}
                      className={`px-8 py-3 rounded-lg text-sm font-semibold cursor-pointer flex items-center gap-2 ${
                        theme === 'dark' 
                          ? 'bg-slate-800 text-blue-400 hover:bg-slate-700 hover:text-blue-300' 
                          : 'bg-gray-100 text-blue-600 hover:bg-gray-200 hover:text-blue-700'
                      } transition-all`}
                    >
                      {unitsExpanded ? (
                        <>
                          <span>Show Less Units</span>
                          <span className="text-lg">⬆️</span>
                        </>
                      ) : (
                        <>
                          <span>Show All {filteredUnits.length} Units</span>
                          <span className="text-lg">⬇️</span>
                        </>
                      )}
                    </button>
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
