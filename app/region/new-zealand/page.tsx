'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getAllUnitsSync } from '@/lib/units-data';
import { uoaMajorsByDegree } from '@/lib/data/uoa-units';

export default function NewZealandPage() {
  const { theme } = useTheme();

  const newZealandUniversities = [
    {
      name: 'University of Auckland',
      slug: 'uoa',
      location: 'Auckland, New Zealand',
      country: 'New Zealand',
      logo: 'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj'
    }
  ];

  const majorMapsByUni: Record<string, Record<string, string[]>> = {
    'uoa': uoaMajorsByDegree
  };

  const [universityStats, setUniversityStats] = useState<Record<string, { 
    units: number; 
    majors: number 
  }>>({});

  // Calculate stats on mount
  useEffect(() => {
    const allUnits = getAllUnitsSync();
    const stats: Record<string, { units: number; majors: number }> = {};
    
    for (const uni of newZealandUniversities) {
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
          <div className="mb-1 md:mb-12">
            <div className="flex items-center gap-1 md:gap-2 mb-0.5 md:mb-4 justify-center text-center">
              <Link 
                href="/universities" 
                className={`text-[7px] md:text-base hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
              >
                ← Back to All Universities
              </Link>
            </div>
            <h1 className={`text-[11px] md:text-5xl font-bold mb-0.5 md:mb-4 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              🇳🇿 New Zealand
            </h1>
          </div>

          {/* Stats Section */}
          <div className={`rounded-md md:rounded-2xl p-2 md:p-8 mb-2 md:mb-12 ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-green-900/30 to-teal-900/30 border md:border-2 border-green-800' 
              : 'bg-gradient-to-r from-green-50 to-teal-50 border md:border-2 border-green-200'
          }`}>
            <h2 className={`text-[9px] md:text-2xl font-bold mb-1.5 md:mb-6 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Education in New Zealand
            </h2>
            
            <div className="grid grid-cols-3 md:grid-cols-3 gap-1.5 md:gap-6 mb-1.5 md:mb-6">
              <div className={`p-1.5 md:p-6 rounded-sm md:rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-[11px] md:text-3xl mb-0.5 md:mb-2">🎓</div>
                <div className={`text-[9px] md:text-3xl font-bold mb-0 md:mb-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                  8
                </div>
                <div className={`text-[7px] md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Universities
                </div>
              </div>
              <div className={`p-1.5 md:p-6 rounded-sm md:rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-[11px] md:text-3xl mb-0.5 md:mb-2">👨‍🎓</div>
                <div className={`text-[9px] md:text-3xl font-bold mb-0 md:mb-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                  200K+
                </div>
                <div className={`text-[7px] md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Students
                </div>
              </div>
              <div className={`p-1.5 md:p-6 rounded-sm md:rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-[11px] md:text-3xl mb-0.5 md:mb-2">⭐</div>
                <div className={`text-[9px] md:text-3xl font-bold mb-0 md:mb-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                  Top 3%
                </div>
                <div className={`text-[7px] md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  QS Rankings
                </div>
              </div>
            </div>
            
            {/* Bio Paragraphs - Moved to bottom */}
            <div>
              <p className={`text-[7px] md:text-base leading-tight md:leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                New Zealand&apos;s eight universities are all ranked in the top 3% globally, offering world-class education in a stunning natural environment. With over 200,000 students overall, individual campuses range from about 3,000 to over 40,000 students. All universities run two main semesters (Feb–Jun, Jul–Nov) plus optional summer school, and award degrees aligned to the NZ Qualifications Framework (Levels 7–10) with external quality assurance (Universities New Zealand/CUAP, NZQA).
              </p>
            </div>
          </div>

          {/* Universities Grid */}
          <div>
            <h2 className={`text-[9px] md:text-3xl font-bold mb-1.5 md:mb-8 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              New Zealand Universities on RateMyUnits
            </h2>
            <div className="grid grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-1.5 md:gap-8">
              {newZealandUniversities.map((university) => (
                <div
                  key={university.slug}
                  className={`group relative ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-md md:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3`}
                >
                  {/* Logo Header */}
                  <div className={`h-12 md:h-40 ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'} relative overflow-hidden flex items-center justify-center`}>
                    <img 
                      src={university.logo} 
                      alt={`${university.name} logo`}
                      className="absolute inset-0 w-full h-full object-cover opacity-25 scale-150"
                    />
                    <img 
                      src={university.logo} 
                      alt={`${university.name} logo`}
                      className="relative z-10 w-full h-full object-contain p-1 md:p-4"
                    />
                    <div className="absolute top-0.5 right-0.5 md:top-4 md:right-4">
                      <span className="bg-white/90 text-gray-800 text-[6px] md:text-xs font-bold px-1 py-0.5 md:px-4 md:py-2 rounded-full shadow-lg">
                        {university.country}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-1 md:p-8">
                    <h3 className={`text-[7px] md:text-2xl font-bold ${theme === 'dark' ? 'text-white group-hover:text-blue-400' : 'text-slate-800 group-hover:text-blue-600'} mb-0.5 md:mb-3 transition-colors leading-tight`}>
                      {university.name}
                    </h3>
                    
                    <p className={`text-[5px] md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-1 md:mb-6 flex items-center`}>
                      <span className="text-[6px] md:text-xl mr-0.5 md:mr-2">📍</span> {university.location}
                    </p>
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-1 md:gap-4 mb-1 md:mb-6">
                      <div className="text-center">
                        <div className={`text-[5px] md:text-sm font-semibold mb-0 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          🎯 MAJORS
                        </div>
                        <div className={`text-[7px] md:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          {universityStats[university.slug]?.majors || 0}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className={`text-[5px] md:text-sm font-semibold mb-0 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          📚 UNITS
                        </div>
                        <div className={`text-[7px] md:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          {universityStats[university.slug]?.units || 0}
                        </div>
                      </div>
                    </div>
                    
                    <Link
                      href={`/university/${university.slug}`}
                      className={`inline-block w-full ${theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white text-[5px] md:text-base px-1 py-0.5 md:px-6 md:py-4 rounded-sm md:rounded-xl hover:shadow-lg transition-all duration-300 font-bold transform group-hover:scale-105 flex items-center justify-center text-center`}
                    >
                      View Units
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className={`mt-2 md:mt-12 mb-4 md:mb-12 p-1 md:p-8 rounded-sm md:rounded-xl text-center ${
            theme === 'dark' 
              ? 'bg-slate-900 border md:border-2 border-slate-800' 
              : 'bg-gray-50 border md:border-2 border-gray-200'
          }`}>
            <h3 className={`text-[6px] md:text-2xl font-bold mb-0.5 md:mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Don&apos;t see your New Zealand university?
            </h3>
            <p className={`mb-0.5 md:mb-6 text-[5px] md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              We&apos;re constantly expanding our coverage. Let us know which university you&apos;d like to see added!
            </p>
            <Link
              href="/contact"
              className="inline-block px-1.5 md:px-8 py-0.5 md:py-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-sm md:rounded-lg transition-colors text-[5px] md:text-base flex items-center justify-center text-center w-auto mx-auto"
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
