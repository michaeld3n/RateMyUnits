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

  const backgroundImages = [
    'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1742',
    'https://images.unsplash.com/photo-1547314283-befb6cc5cf29?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2064',
    'https://images.unsplash.com/photo-1595125990323-885cec5217ff?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://plus.unsplash.com/premium_photo-1661963939186-973fd7a5c452?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://images.unsplash.com/photo-1574791326400-feb1a7a4527b?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1742',
    'https://images.unsplash.com/photo-1616894671635-e591fec8ef1e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://images.unsplash.com/photo-1613186656588-15bde9f1c493?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2064'
  ];

  // Start with 0 to avoid hydration mismatch, then randomize on mount
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Set random initial value on client mount
  useEffect(() => {
    setCurrentImageIndex(Math.floor(Math.random() * backgroundImages.length));
  }, []);

  // Get random index that's different from current
  const getRandomDifferentIndex = (current: number, arrayLength: number) => {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * arrayLength);
    } while (newIndex === current && arrayLength > 1);
    return newIndex;
  };

  // Cycle through random images every 6.7 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => getRandomDifferentIndex(prev, backgroundImages.length));
    }, 6700);
    return () => clearInterval(interval);
  }, [backgroundImages.length]);

  const newZealandUniversities = [
    {
      name: 'University of Auckland',
      slug: 'uoa',
      location: 'Auckland',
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
      <main className={`min-h-screen pt-28 relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-white'}`}>
        {/* Background Image with Blur and Overlay */}
        <div className="fixed inset-0 z-0">
          {/* Render all images with opacity transitions for smooth crossfade */}
          {backgroundImages.map((img, index) => (
            <div
              key={index}
              className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-500 ease-in-out"
              style={{
                backgroundImage: `url(${img})`,
                filter: 'blur(4px)',
                transform: 'scale(1.1)',
                opacity: currentImageIndex === index ? 1 : 0,
              }}
            />
          ))}
          {/* Overlay for dimming/brightening */}
          <div 
            className={`absolute inset-0 ${
              theme === 'dark' 
                ? 'bg-black/70' 
                : 'bg-white/60'
            }`}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6">
          {/* Header Section */}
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
              🇳🇿 New Zealand
            </h1>
          </div>

          {/* Stats Section */}
          <div className={`rounded-xl md:rounded-2xl p-6 md:p-8 mb-8 md:mb-12 ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-green-900/30 to-teal-900/30 border-2 border-green-800' 
              : 'bg-gradient-to-r from-green-50 to-teal-50 border-2 border-green-200'
          }`}>
            <h2 className={`text-xl md:text-2xl font-bold mb-4 md:mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Education in New Zealand
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6">
              <div className={`p-4 md:p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-2xl md:text-3xl mb-2">🎓</div>
                <div className={`text-2xl md:text-3xl font-bold mb-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                  8
                </div>
                <div className={`text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Universities
                </div>
              </div>
              <div className={`p-4 md:p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-2xl md:text-3xl mb-2">👨‍🎓</div>
                <div className={`text-2xl md:text-3xl font-bold mb-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                  200K+
                </div>
                <div className={`text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  University Students
                </div>
              </div>
              <div className={`p-4 md:p-6 rounded-lg ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-white/70'}`}>
                <div className="text-2xl md:text-3xl mb-2">⭐</div>
                <div className={`text-2xl md:text-3xl font-bold mb-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                  Top 3%
                </div>
                <div className={`text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  QS World Rankings
                </div>
              </div>
            </div>
            
            {/* Bio Paragraphs - Moved to bottom */}
            <div>
              <p className={`text-sm md:text-base leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                New Zealand&apos;s eight universities are all ranked in the top 3% globally, offering world-class education in a stunning natural environment. With over 200,000 students overall, individual campuses range from about 3,000 to over 40,000 students. All universities run two main semesters (Feb–Jun, Jul–Nov) plus optional summer school, and award degrees aligned to the NZ Qualifications Framework (Levels 7–10) with external quality assurance (Universities New Zealand/CUAP, NZQA).
              </p>
            </div>
          </div>

          {/* Universities Grid */}
          <div>
            <h2 className={`text-2xl md:text-3xl font-bold mb-6 md:mb-8 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              New Zealand Universities on RateMyUnits
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {newZealandUniversities.map((university) => (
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
                      {university.name}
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
              Don&apos;t see your New Zealand university?
            </h3>
            <p className={`mb-4 md:mb-6 text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              We&apos;re constantly expanding our coverage. Let us know which university you&apos;d like to see added!
            </p>
            <Link
              href="/contact"
              className="inline-block px-6 md:px-8 py-3 md:py-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors text-sm md:text-base"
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
