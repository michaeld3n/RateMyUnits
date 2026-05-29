'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getAllUnitsSync } from '@/lib/units-data';
import { usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uwaMajorsByDegree } from '@/lib/data/uwa-units';

export default function AustraliaPage() {
  const { theme } = useTheme();

  const australianUniversities = [
    {
      name: 'University of Sydney',
      slug: 'usyd',
      location: 'Sydney, NSW, Australia',
      country: 'Australia',
      logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg'
    },
    {
      name: 'University of Western Australia',
      slug: 'uwa',
      location: 'Perth, WA, Australia',
      country: 'Australia',
      logo: 'https://coursera-university-assets.s3.amazonaws.com/fa/e5fc20724e11e5bf36bff635f1f3bb/UWA-Full-Ver-CMYK3.png'
    }
  ];

  const majorMapsByUni: Record<string, Record<string, string[]>> = {
    'usyd': usydMajorsByDegree,
    'uwa': uwaMajorsByDegree
  };

  const [universityStats, setUniversityStats] = useState<Record<string, { 
    units: number; 
    majors: number 
  }>>({});

  // Calculate stats on mount
  useEffect(() => {
    const allUnits = getAllUnitsSync();
    const stats: Record<string, { units: number; majors: number }> = {};
    
    for (const uni of australianUniversities) {
      // Get unit count
      const unitCount = allUnits.filter(u => u.universitySlug === uni.slug).length;
      
      // Get unique major count
      const majorsByDegree = majorMapsByUni[uni.slug] || {};
      const allMajorsSet = new Set<string>();
      
      Object.values(majorsByDegree).forEach((majors: string[]) => {
        if (Array.isArray(majors)) {
          majors.forEach(major => allMajorsSet.add(major));
        }
      });
      
      const majorCount = allMajorsSet.size;
      
      stats[uni.slug] = {
        units: unitCount,
        majors: majorCount
      };
    }
    
    setUniversityStats(stats);
  }, []);

  return (
    <>
      <Header />
      <main className={`min-h-screen pt-16 md:pt-28 relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        {/* Background Image with Blur and Overlay - REMOVED */}
        
        <div className="max-w-7xl mx-auto px-2 md:px-8 pb-6 md:pb-20 relative z-10">
          {/* Breadcrumb */}
          <div className="mb-3 md:mb-12">
            <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-4 justify-center text-center">
              <Link 
                href="/universities" 
                className={`text-xs md:text-base hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
              >
                ← Back to All Universities
              </Link>
            </div>
            <h1 className={`text-2xl md:text-5xl font-bold mb-1 md:mb-4 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              🇦🇺 Australia
            </h1>
            <p className={`text-sm md:text-xl text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Explore student reviews from universities across Australia
            </p>
          </div>

          {/* Stats Section */}
          <div className={`rounded-md md:rounded-2xl p-2 md:p-8 mb-2 md:mb-12 ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 border md:border-2 border-blue-800' 
              : 'bg-gradient-to-r from-blue-50 to-purple-50 border md:border-2 border-blue-200'
          }`}>
            <h2 className={`text-base md:text-2xl font-bold mb-3 md:mb-6 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Education in Australia
            </h2>
            <div className="grid grid-cols-3 md:grid-cols-3 gap-2 md:gap-6 mb-3 md:mb-6">
              <div className={`p-3 md:p-6 rounded-lg md:rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-xl md:text-3xl mb-1 md:mb-2">🎓</div>
                <div className={`text-base md:text-3xl font-bold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                  43
                </div>
                <div className={`text-xs md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Universities
                </div>
              </div>
              <div className={`p-3 md:p-6 rounded-lg md:rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-xl md:text-3xl mb-1 md:mb-2">👨‍🎓</div>
                <div className={`text-base md:text-3xl font-bold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                  1.5M+
                </div>
                <div className={`text-xs md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Students
                </div>
              </div>
              <div className={`p-3 md:p-6 rounded-lg md:rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-xl md:text-3xl mb-1 md:mb-2">🌏</div>
                <div className={`text-base md:text-3xl font-bold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                  3rd
                </div>
                <div className={`text-xs md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Study Destination
                </div>
              </div>
            </div>
            
            {/* Bio */}
            <div>
              <p className={`text-xs md:text-base leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Australia&apos;s 40+ universities include many that feature in global rankings, spanning metropolitan and regional campuses. With over one million students overall, individual campuses range from about 5,000 to 80,000+ students. Most run two main semesters (late Feb–Jun, Jul–Nov), though some use trimesters/terms. Degrees align to the Australian Qualifications Framework (AQF Levels 7–10) with external quality assurance by TEQSA.
              </p>
            </div>
          </div>

          {/* Universities Grid */}
          <div>
            <h2 className={`text-lg md:text-3xl font-bold mb-3 md:mb-8 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Australian Universities on RateMyUnits
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
              {australianUniversities.map((university) => (
                <div
                  key={university.slug}
                  className={`group relative ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-xl md:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 md:hover:-translate-y-3`}
                >
                  {/* Logo Header */}
                  <div className={`h-32 md:h-40 ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'} relative overflow-hidden flex items-center justify-center`}>
                    <img 
                      src={university.logo} 
                      alt={`${university.name} logo`}
                      className="absolute inset-0 w-full h-full object-cover opacity-25 scale-150"
                    />
                    <img 
                      src={university.logo} 
                      alt={`${university.name} logo`}
                      className="relative z-10 w-full h-full object-contain p-4 md:p-4"
                    />
                    <div className="absolute top-2 right-2 md:top-4 md:right-4">
                      <span className="bg-white/90 text-gray-800 text-xs font-bold px-2 py-1 md:px-4 md:py-2 rounded-full shadow-lg">
                        {university.country}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4 md:p-8">
                    <h3 className={`text-base md:text-2xl font-bold ${theme === 'dark' ? 'text-white group-hover:text-blue-400' : 'text-slate-800 group-hover:text-blue-600'} mb-1.5 md:mb-3 transition-colors leading-tight`}>
                      {university.slug === 'unsw' ? 'University of NSW' : university.name}
                    </h3>
                    
                    <p className={`text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-3 md:mb-6 flex items-center`}>
                      <span className="text-sm md:text-xl mr-1 md:mr-2">📍</span> {university.location}
                    </p>
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-3 md:gap-4 mb-4 md:mb-6">
                      <div className="text-center">
                        <div className={`text-sm font-semibold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          🎯 MAJORS
                        </div>
                        <div className={`text-lg md:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          {universityStats[university.slug]?.majors || 0}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className={`text-sm font-semibold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          📚 UNITS
                        </div>
                        <div className={`text-lg md:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          {universityStats[university.slug]?.units || 0}
                        </div>
                      </div>
                    </div>
                    
                    <Link
                      href={`/university/${university.slug}`}
                      className={`inline-block w-full ${theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white text-sm md:text-base px-4 py-2.5 md:px-6 md:py-4 rounded-lg md:rounded-xl hover:shadow-lg transition-all duration-300 font-bold transform group-hover:scale-105 flex items-center justify-center text-center`}
                    >
                      View Units
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className={`mt-6 md:mt-12 mb-6 md:mb-12 p-4 md:p-8 rounded-xl md:rounded-xl text-center ${
            theme === 'dark' 
              ? 'bg-slate-900 border border-slate-800' 
              : 'bg-gray-50 border border-gray-200'
          }`}>
            <h3 className={`text-base md:text-2xl font-bold mb-2 md:mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Don&apos;t see your Australian university?
            </h3>
            <p className={`mb-3 md:mb-6 text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              We&apos;re constantly expanding our coverage. Let us know which university you&apos;d like to see added!
            </p>
            <Link
              href="/contact"
              className="inline-block px-6 md:px-8 py-2.5 md:py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg md:rounded-lg transition-colors text-sm md:text-base"
            >
              Suggest a University
            </Link>
          </div>
        </div>
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </>
  );
}
