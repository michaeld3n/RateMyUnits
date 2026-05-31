'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdUnit from '@/components/AdUnit';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';
import { useEffect, useState } from 'react';
import { getAllUnitsSync } from '@/lib/units-data';
import { usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { uwaMajorsByDegree } from '@/lib/data/uwa-units';
import CountUp from '@/components/CountUp';
import dynamic from 'next/dynamic';

const InteractiveWorldMap = dynamic(() => import('@/components/InteractiveWorldMap'), { ssr: false });

interface University {
  name: string;
  slug: string;
  location: string;
  country: string;
  logo: string;
  wikipedia?: string;
}

const universities: University[] = [
  {
    name: 'University of Sydney',
    slug: 'usyd',
    location: 'Sydney, NSW, Australia',
    country: 'Australia',
    logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg',
    wikipedia: 'https://en.wikipedia.org/wiki/University_of_Sydney'
  },
  {
    name: 'University of Auckland',
    slug: 'uoa',
    location: 'Auckland, New Zealand',
    country: 'New Zealand',
    logo: 'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj',
    wikipedia: 'https://en.wikipedia.org/wiki/University_of_Auckland'
  },
  {
    name: 'University of Western Australia',
    slug: 'uwa',
    location: 'Perth, WA, Australia',
    country: 'Australia',
    logo: 'https://coursera-university-assets.s3.amazonaws.com/fa/e5fc20724e11e5bf36bff635f1f3bb/UWA-Full-Ver-CMYK3.png',
    wikipedia: 'https://en.wikipedia.org/wiki/University_of_Western_Australia'
  }
];

const majorMapsByUni: Record<string, Record<string, string[]>> = {
  'usyd': usydMajorsByDegree,
  'uoa': uoaMajorsByDegree,
  'uwa': uwaMajorsByDegree
};

export default function UniversitiesPage() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages, backgroundEnabled } = useBackground();
  
  const [universityStats, setUniversityStats] = useState<Record<string, { 
    units: number; 
    majors: number;
    reviews: number;
    testResources: number;
    studyResources: number;
  }>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const allUnits = getAllUnitsSync();

      // Fetch all universities in parallel instead of sequentially
      const results = await Promise.all(
        universities.map(async (uni) => {
          const unitCount = allUnits.filter(u => u.universitySlug === uni.slug).length;

          const majorsByDegree = majorMapsByUni[uni.slug] || {};
          let totalMajorCount = 0;
          Object.values(majorsByDegree).forEach((majors: string[]) => {
            if (Array.isArray(majors)) totalMajorCount += majors.length;
          });

          // Fire both API calls simultaneously
          const [reviewResponse, resResponse] = await Promise.all([
            fetch(`/api/reviews/stats/university?slug=${uni.slug}`).catch(() => null),
            fetch(`/api/resources/stats/university?slug=${uni.slug}`).catch(() => null),
          ]);

          let reviewCount = 0, testResources = 0, studyResources = 0;
          if (reviewResponse?.ok) {
            const data = await reviewResponse.json().catch(() => ({}));
            reviewCount = data.total || 0;
          }
          if (resResponse?.ok) {
            const resData = await resResponse.json().catch(() => ({}));
            testResources = resData.testResources || 0;
            studyResources = resData.studyResources || 0;
          }

          return {
            slug: uni.slug,
            stats: { units: unitCount, majors: totalMajorCount, reviews: reviewCount, testResources, studyResources },
          };
        })
      );

      const stats: Record<string, { units: number; majors: number; reviews: number; testResources: number; studyResources: number }> = {};
      results.forEach(({ slug, stats: s }) => { stats[slug] = s; });

      setUniversityStats(stats);
      setIsLoading(false);
    };

    fetchStats();
  }, []);

  // Filter universities based on search query
  const filteredUniversities = universities.filter(uni => 
    uni.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    uni.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    uni.country.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <>
      <Header />
      <main className={`min-h-screen pt-20 md:pt-28 pb-12 md:pb-20 ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          {/* Header Section */}
          <div className="text-center mb-5 md:mb-8">
            <h1 className={`text-2xl md:text-4xl lg:text-5xl font-bold mb-2 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Universities <span className="text-blue-600">Directory</span>
            </h1>
            <p className={`text-sm md:text-base lg:text-lg mb-4 md:mb-8 px-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Browse universities and explore student reviews
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search universities by name, location, or country..."
                  className={`w-full px-4 md:px-5 py-2.5 md:py-3.5 rounded-lg md:rounded-xl border text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                    theme === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
                <svg 
                  className={`absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Results count */}
          {searchQuery && (
            <div className={`text-center mb-4 md:mb-6 text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Found {filteredUniversities.length} {filteredUniversities.length === 1 ? 'university' : 'universities'}
            </div>
          )}
          
          {/* University Cards */}
          {filteredUniversities.length === 0 ? (
            <div className={`text-center py-12 md:py-16 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <div className="text-3xl md:text-5xl mb-3 md:mb-4">🔍</div>
              <p className="text-base md:text-lg font-medium mb-1 md:mb-2">No universities found</p>
              <p className="text-xs md:text-sm">Try adjusting your search terms</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 lg:gap-6 mb-12 md:mb-20">
          {filteredUniversities.map((university) => (
            <Link
              key={university.slug}
              href={`/university/${university.slug}`}
              className="group block"
            >
              <div className={`h-full rounded-lg md:rounded-xl transition-all duration-300 hover:shadow-xl ${
                theme === 'dark' 
                  ? 'bg-slate-900 border border-slate-800 hover:border-slate-700' 
                  : 'bg-white border border-gray-200 hover:border-gray-300 shadow-sm'
              }`}>
                
                {/* University Logo Header */}
                <div className={`p-3 md:p-4 lg:p-6 border-b md:h-24 lg:h-28 xl:h-[7.5rem] overflow-hidden flex items-center ${theme === 'dark' ? 'border-slate-800' : 'border-gray-100'}`}>
                  <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3 lg:gap-4 w-full">
                    <img 
                      src={university.logo} 
                      alt={`${university.name} logo`}
                      className="h-14 w-14 md:h-12 md:w-12 lg:h-16 lg:w-16 object-contain rounded-lg"
                    />
                    <div className="flex-1 text-center md:text-left flex flex-col justify-center">
                      <h3 className={`text-xs md:text-sm lg:text-base xl:text-lg font-bold leading-tight mb-0.5 md:mb-1 ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        {university.slug === 'unsw' ? 'University of NSW' : university.name}
                      </h3>
                      <div className={`flex items-center justify-center md:justify-start gap-1 md:gap-1.5 text-xs lg:text-sm ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        <span>📍</span>
                        <span>{university.location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats Grid - Hidden on mobile */}
                <div className="hidden md:block p-4 lg:p-6">
                  <div className="grid grid-cols-3 gap-2 md:gap-3 lg:gap-4 mb-2 md:mb-3">
                    {/* Subjects/Majors */}
                    <div className="text-center">
                      <div className={`text-xs font-semibold mb-1 md:mb-1.5 uppercase tracking-wide ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        Subjects
                      </div>
                      <div className={`text-base md:text-xl lg:text-2xl font-bold ${
                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                        {isLoading ? (
                          <span className="text-sm md:text-base lg:text-lg">...</span>
                        ) : (
                          <CountUp 
                            to={universityStats[university.slug]?.majors || 0}
                            duration={2}
                            separator=","
                          />
                        )}
                      </div>
                    </div>
                    
                    {/* Units */}
                    <div className="text-center">
                      <div className={`text-xs font-semibold mb-1 md:mb-1.5 uppercase tracking-wide ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        Units
                      </div>
                      <div className={`text-base md:text-xl lg:text-2xl font-bold ${
                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                        {isLoading ? (
                          <span className="text-sm md:text-base lg:text-lg">...</span>
                        ) : (
                          <CountUp 
                            to={universityStats[university.slug]?.units || 0}
                            duration={2}
                            separator=","
                          />
                        )}
                      </div>
                    </div>

                    {/* Reviews */}
                    <div className="text-center">
                      <div className={`text-xs font-semibold mb-1 md:mb-1.5 uppercase tracking-wide ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        Reviews
                      </div>
                      <div className={`text-base md:text-xl lg:text-2xl font-bold ${
                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                        {isLoading ? (
                          <span className="text-sm md:text-base lg:text-lg">...</span>
                        ) : (
                          <CountUp 
                            to={universityStats[university.slug]?.reviews || 0}
                            duration={2}
                            separator=","
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Resources Row */}
                  <div className={`grid grid-cols-2 gap-2 md:gap-3 lg:gap-4 mb-3 md:mb-4 lg:mb-5 pt-2 md:pt-3 border-t ${
                    theme === 'dark' ? 'border-slate-700' : 'border-gray-100'
                  }`}>
                    {/* Test Resources */}
                    <div className="text-center">
                      <div className={`text-xs font-semibold mb-1 md:mb-1.5 uppercase tracking-wide ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        📝 Test Resources
                      </div>
                      <div className={`text-base md:text-xl lg:text-2xl font-bold ${
                        theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {isLoading ? (
                          <span className="text-sm md:text-base lg:text-lg">...</span>
                        ) : (
                          <CountUp
                            to={universityStats[university.slug]?.testResources || 0}
                            duration={2}
                            separator=","
                          />
                        )}
                      </div>
                    </div>

                    {/* General Study Resources */}
                    <div className="text-center">
                      <div className={`text-xs font-semibold mb-1 md:mb-1.5 uppercase tracking-wide ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        📚 Study Resources
                      </div>
                      <div className={`text-base md:text-xl lg:text-2xl font-bold ${
                        theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {isLoading ? (
                          <span className="text-sm md:text-base lg:text-lg">...</span>
                        ) : (
                          <CountUp
                            to={universityStats[university.slug]?.studyResources || 0}
                            duration={2}
                            separator=","
                          />
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* CTA Button - Hidden on mobile */}
                  <button className={`w-full py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}>
                    View Details →
                  </button>
                </div>
              </div>
            </Link>
          ))}
          </div>
          )}

          {/* Interactive Map Section */}
          <div className="mt-12 md:mt-20">
            <div className="text-center mb-8 md:mb-12">
              <h2 className={`text-2xl md:text-3xl lg:text-4xl font-bold mb-2 md:mb-4 px-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Find Your <span className="text-blue-600">University</span>
              </h2>
              <p className={`text-sm md:text-base lg:text-lg px-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Click on any city marker to view universities and navigate directly
              </p>
            </div>
            
            <div className="max-w-6xl mx-auto">
              <InteractiveWorldMap theme={theme} />
            </div>
          </div>
        </div>
      </main>
      {/* Ad — above footer */}
      <AdUnit slot="9606330226" className="max-w-5xl mx-auto px-4 py-6" />
      <Footer />
    </>
  );
}