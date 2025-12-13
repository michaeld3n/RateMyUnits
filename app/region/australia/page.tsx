'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getAllUnitsSync } from '@/lib/units-data';
import { usydMajorsByDegree } from '@/lib/data/usyd-units';
import { unswMajorsByDegree } from '@/lib/data/unsw-units';

export default function AustraliaPage() {
  const { theme } = useTheme();

  const australianUniversities = [
    {
      name: 'University of Sydney',
      slug: 'usyd',
      location: 'Sydney, NSW',
      country: 'Australia',
      logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg'
    },
    {
      name: 'University of New South Wales',
      slug: 'unsw',
      location: 'Sydney, NSW',
      country: 'Australia',
      logo: 'https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj'
    }
  ];

  const majorMapsByUni: Record<string, Record<string, string[]>> = {
    'usyd': usydMajorsByDegree,
    'unsw': unswMajorsByDegree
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
      <main className={`min-h-screen pt-28 relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        {/* Background Image with Blur and Overlay - REMOVED */}
        
        <div className="max-w-7xl mx-auto px-6 md:px-8 pb-20 relative z-10">
          {/* Breadcrumb */}
          <div className="mb-8 md:mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Link 
                href="/universities" 
                className={`text-sm md:text-base hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
              >
                ← Back to All Universities
              </Link>
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              🇦🇺 Australia
            </h1>
            <p className={`text-base md:text-xl ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Explore student reviews from universities across Australia
            </p>
          </div>

          {/* Stats Section */}
          <div className={`rounded-xl md:rounded-2xl p-6 md:p-8 mb-8 md:mb-12 ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-2 border-blue-800' 
              : 'bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200'
          }`}>
            <h2 className={`text-xl md:text-2xl font-bold mb-4 md:mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Education in Australia
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6">
              <div className={`p-4 md:p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-2xl md:text-3xl mb-2">🎓</div>
                <div className={`text-2xl md:text-3xl font-bold mb-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                  43
                </div>
                <div className={`text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Universities
                </div>
              </div>
              <div className={`p-4 md:p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-2xl md:text-3xl mb-2">👨‍🎓</div>
                <div className={`text-2xl md:text-3xl font-bold mb-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                  1.5M+
                </div>
                <div className={`text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  University Students
                </div>
              </div>
              <div className={`p-4 md:p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-2xl md:text-3xl mb-2">🌏</div>
                <div className={`text-2xl md:text-3xl font-bold mb-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                  3rd
                </div>
                <div className={`text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Most Popular Study Destination
                </div>
              </div>
            </div>
            
            {/* Bio */}
            <div>
              <p className={`text-sm md:text-base leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Australia&apos;s 40+ universities include many that feature in global rankings, spanning metropolitan and regional campuses. With over one million students overall, individual campuses range from about 5,000 to 80,000+ students. Most run two main semesters (late Feb–Jun, Jul–Nov), though some use trimesters/terms. Degrees align to the Australian Qualifications Framework (AQF Levels 7–10) with external quality assurance by TEQSA.
              </p>
            </div>
          </div>

          {/* Universities Grid */}
          <div>
            <h2 className={`text-2xl md:text-3xl font-bold mb-6 md:mb-8 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Australian Universities on RateMyUnits
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {australianUniversities.map((university) => (
                <div
                  key={university.slug}
                  className={`group relative ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3`}
                >
                  {/* Logo Header */}
                  <div className={`h-40 ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'} relative overflow-hidden flex items-center justify-center`}>
                    <img 
                      src={university.logo} 
                      alt={`${university.name} logo`}
                      className="absolute inset-0 w-full h-full object-cover opacity-25 scale-150"
                    />
                    <img 
                      src={university.logo} 
                      alt={`${university.name} logo`}
                      className="relative z-10 w-full h-full object-contain p-4"
                    />
                    <div className="absolute top-4 right-4">
                      <span className="bg-white/90 text-gray-800 text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                        {university.country}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-8">
                    <h3 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white group-hover:text-blue-400' : 'text-slate-800 group-hover:text-blue-600'} mb-3 transition-colors`}>
                      {university.slug === 'unsw' ? 'University of NSW' : university.name}
                    </h3>
                    
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-6 flex items-center`}>
                      <span className="text-xl mr-2">📍</span> {university.location}, {university.country}
                    </p>
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="text-center">
                        <div className={`text-sm font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          🎯 MAJORS
                        </div>
                        <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          {universityStats[university.slug]?.majors || 0}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className={`text-sm font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          📚 UNITS
                        </div>
                        <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          {universityStats[university.slug]?.units || 0}
                        </div>
                      </div>
                    </div>
                    
                    <Link
                      href={`/university/${university.slug}`}
                      className={`inline-block w-full text-center ${theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white px-6 py-4 rounded-xl hover:shadow-lg transition-all duration-300 font-bold transform group-hover:scale-105`}
                    >
                      View Units
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className={`mt-8 md:mt-12 mb-12 p-6 md:p-8 rounded-xl text-center ${
            theme === 'dark' 
              ? 'bg-slate-900 border-2 border-slate-800' 
              : 'bg-gray-50 border-2 border-gray-200'
          }`}>
            <h3 className={`text-xl md:text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Don&apos;t see your Australian university?
            </h3>
            <p className={`mb-4 md:mb-6 text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              We&apos;re constantly expanding our coverage. Let us know which university you&apos;d like to see added!
            </p>
            <Link
              href="/contact"
              className="inline-block px-6 md:px-8 py-3 md:py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors text-sm md:text-base"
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
