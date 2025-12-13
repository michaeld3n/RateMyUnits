'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';
import { useEffect, useState } from 'react';
import { getAllUnitsSync } from '@/lib/units-data';
import { usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { unswMajorsByDegree } from '@/lib/data/unsw-units';
import CountUp from '@/components/CountUp';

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
    location: 'Sydney, NSW',
    country: 'Australia',
    logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg',
    wikipedia: 'https://en.wikipedia.org/wiki/University_of_Sydney'
  },
  {
    name: 'University of Auckland',
    slug: 'uoa',
    location: 'Auckland',
    country: 'New Zealand',
    logo: 'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj',
    wikipedia: 'https://en.wikipedia.org/wiki/University_of_Auckland'
  },
  {
    name: 'University of New South Wales',
    slug: 'unsw',
    location: 'Sydney, NSW',
    country: 'Australia',
    logo: 'https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj',
    wikipedia: 'https://en.wikipedia.org/wiki/University_of_New_South_Wales'
  }
];

const majorMapsByUni: Record<string, Record<string, string[]>> = {
  'usyd': usydMajorsByDegree,
  'uoa': uoaMajorsByDegree,
  'unsw': unswMajorsByDegree
};

export default function UniversitiesPage() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages, backgroundEnabled } = useBackground();
  
  const [universityStats, setUniversityStats] = useState<Record<string, { 
    units: number; 
    majors: number 
  }>>({});

  useEffect(() => {
    const allUnits = getAllUnitsSync();
    const stats: Record<string, { units: number; majors: number }> = {};
    
    for (const uni of universities) {
      // Get unit count
      const unitCount = allUnits.filter(u => u.universitySlug === uni.slug).length;
      
      // Get total major count by summing all majors from all degrees
      const majorsByDegree = majorMapsByUni[uni.slug] || {};
      let totalMajorCount = 0;
      
      // Count all majors from all degrees (not unique - same major in different degrees counts separately)
      Object.values(majorsByDegree).forEach((majors: string[]) => {
        if (Array.isArray(majors)) {
          totalMajorCount += majors.length;
        }
      });
      
      stats[uni.slug] = {
        units: unitCount,
        majors: totalMajorCount
      };
    }
    
    setUniversityStats(stats);
  }, []);
  
  return (
    <>
      <Header />
      <main className="min-h-screen pt-28 relative overflow-hidden">
        {/* Hero Background Images - spans entire page */}
        {backgroundEnabled && backgroundImages.map((img, index) => (
          <div
            key={index}
            className="fixed inset-0 transition-opacity duration-1000 ease-in-out"
            style={{
              backgroundImage: `url(${img})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(2px)',
              transform: 'scale(1.1)',
              opacity: currentImageIndex === index ? 1 : 0,
              zIndex: -20,
            }}
          />
        ))}
        {/* Overlay for hero background */}
        {backgroundEnabled && (
          <div 
            className={theme === 'dark' ? 'bg-black/30' : 'bg-white/30'}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: -10,
            }}
          />
        )}

        <div className="pb-12 relative z-10">
          <div className="max-w-7xl mx-auto px-6">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className={`text-4xl md:text-5xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Universities <span className="text-blue-600">Directory</span>
              </h1>
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Browse universities and explore student reviews
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {universities.map((university) => (
              <div
                key={university.slug}
                className={`group relative ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2`}
              >
                {/* Logo Header - Clickable */}
                <Link href={`/university/${university.slug}`}>
                  <div className={`h-36 ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'} relative overflow-hidden flex items-center justify-center cursor-pointer`}>
                    <img 
                      src={university.logo} 
                      alt={`${university.name} logo`}
                      className="absolute inset-0 w-full h-full object-cover opacity-25 scale-150"
                    />
                    <img 
                      src={university.logo} 
                      alt={`${university.name} logo`}
                      className="relative z-10 w-full h-full object-contain p-3 transition-transform group-hover:scale-105"
                    />
                    <div className="absolute top-3 right-3">
                      <span className="bg-white/90 text-gray-800 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                        {university.country}
                      </span>
                    </div>
                  </div>
                </Link>

                {/* Content */}
                <div className="p-6">
                  <Link href={`/university/${university.slug}`}>
                    <h3 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white group-hover:text-blue-400' : 'text-slate-800 group-hover:text-blue-600'} mb-2 transition-colors cursor-pointer`}>
                      {university.slug === 'unsw' ? 'University of NSW' : university.name}
                    </h3>
                  </Link>
                  
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-4 flex items-center`}>
                    <span className="text-lg mr-1.5">📍</span> {university.location}, {university.country}
                  </p>
                  
                  {/* Available on RMU Label */}
                  <div className={`text-center mb-3 pb-3 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}>
                    <p className={`text-xs font-semibold uppercase tracking-wide ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                      Available on RateMyUnits
                    </p>
                  </div>
                  
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-5">
                    <div className="text-center">
                      <div className={`text-xs font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        🎯 MAJORS/SUBJECTS
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                        <CountUp 
                          to={universityStats[university.slug]?.majors || 0}
                          duration={2}
                          separator=","
                        />
                      </div>
                    </div>
                    <div className="text-center">
                      <div className={`text-xs font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        📚 SUPPORTED UNITS
                      </div>
                      <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                        <CountUp 
                          to={universityStats[university.slug]?.units || 0}
                          duration={2}
                          separator=","
                        />
                      </div>
                    </div>
                  </div>
                  
                  <Link
                    href={`/university/${university.slug}`}
                    className={`inline-block w-full text-center ${theme === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white px-4 py-3 rounded-lg hover:shadow-lg transition-all duration-300 font-semibold text-sm transform group-hover:scale-105`}
                  >
                    View Units
                  </Link>
                </div>
              </div>
            ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
