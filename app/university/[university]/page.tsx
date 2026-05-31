'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdUnit from '@/components/AdUnit';
import UnitCard from '@/components/UnitCard';
import { useTheme } from '@/contexts/ThemeContext';
import { getAllUnitsSync } from '@/lib/units-data';
import { usydDegrees, usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaDegrees, uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { unswDegrees, unswMajorsByDegree } from '@/lib/data/unsw-units';
import { uwaDegrees, uwaMajorsByDegree } from '@/lib/data/uwa-units';
import { getReviewStats } from '@/lib/supabase';
import Link from 'next/link';
import Image from 'next/image';
import { useBackground } from '@/contexts/BackgroundContext';

// University information
const universityInfo: Record<string, { 
  name: string; 
  established: string; 
  location: string; 
  students: string; 
  description: string;
  logo: string;
  country: string;
  backgroundImage?: string;
  socialLinks?: {
    website?: string;
    instagram?: string;
    linkedin?: string;
    facebook?: string;
    twitter?: string;
    reddit?: string;
    wikipedia?: string;
  };
}> = {
  usyd: {
    name: 'University of Sydney',
    established: '1850',
    location: 'Sydney, Australia',
    students: '75,000+',
    description: 'The University of Sydney is Australia\'s oldest university (founded 1850) and consistently ranks among the world\'s top institutions. Located in the heart of Sydney across multiple campuses including Camperdown/Darlington, Cumberland, and Camden, the university is renowned for its historic sandstone architecture, world-class research facilities, and strong industry connections. With over 400 areas of study and a vibrant student community of 75,000, including 30,000+ international students from 170 countries, USYD offers an exceptional educational experience in one of the world\'s most liveable cities.',
    logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg',
    country: 'Australia',
    backgroundImage: 'https://images.unsplash.com/photo-1668720548027-5562c4374eb0?q=80&w=2236&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    socialLinks: {
      website: 'https://www.sydney.edu.au',
      instagram: 'https://www.instagram.com/sydney_uni',
      linkedin: 'https://www.linkedin.com/school/university-of-sydney',
      facebook: 'https://www.facebook.com/sydneyuni',
      twitter: 'https://twitter.com/sydney_uni',
      reddit: 'https://www.reddit.com/r/usyd',
      wikipedia: 'https://en.wikipedia.org/wiki/University_of_Sydney'
    }
  },
  uoa: {
    name: 'University of Auckland',
    established: '1883',
    location: 'Auckland, New Zealand',
    students: '40,000+',
    description: 'The University of Auckland is New Zealand\'s largest and highest-ranked university. Established in 1883 and situated across five campuses (City, Grafton, Newmarket, Epsom, and Tai Tokerau), UoA is located in Auckland, the country\'s most diverse and cosmopolitan city. Home to over 43,000 students including 10,000+ international students from more than 120 countries, the university is recognized for its research excellence, innovative teaching methods, and strong Pacific focus. With eight faculties and two large research institutes, UoA offers comprehensive programs across arts, business, engineering, medical and health sciences, creative arts, law, and sciences.',
    logo: 'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj',
    country: 'New Zealand',
    backgroundImage: 'https://www.psbedu.paris/sites/default/files/styles/1_80_1920x1065/public/2025-09/UoA%20-%20Clock%20Tower.jpg.webp?itok=Fys0m9IY',
    socialLinks: {
      website: 'https://www.auckland.ac.nz',
      instagram: 'https://www.instagram.com/universityofauckland',
      linkedin: 'https://www.linkedin.com/school/university-of-auckland',
      facebook: 'https://www.facebook.com/UniOfAuckland',
      twitter: 'https://twitter.com/aucklanduni',
      reddit: 'https://www.reddit.com/r/universityofauckland',
      wikipedia: 'https://en.wikipedia.org/wiki/University_of_Auckland'
    }
  },
  unsw: {
    name: 'University of New South Wales',
    established: '1949',
    location: 'Sydney, Australia',
    students: '60,000+',
    description: 'UNSW Sydney is a world-leading research and teaching university renowned for its science, technology, engineering, business, and law programs. Founded in 1949 as a founding member of Australia\'s prestigious Group of Eight, UNSW is committed to advancing knowledge and solving real-world problems through innovative research and education. Located across three campuses in Sydney\'s eastern suburbs (Kensington, Paddington) and Canberra (ADFA), the university serves over 64,000 students, including 22,000+ international students from 130+ countries. UNSW is particularly recognized for its strong industry partnerships, entrepreneurial culture, and graduate employability outcomes.',
    logo: 'https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj',
    country: 'Australia',
    socialLinks: {
      website: 'https://www.unsw.edu.au',
      instagram: 'https://www.instagram.com/unsw',
      linkedin: 'https://www.linkedin.com/school/unsw',
      facebook: 'https://www.facebook.com/unsw',
      twitter: 'https://twitter.com/unsw',
      reddit: 'https://www.reddit.com/r/unsw',
      wikipedia: 'https://en.wikipedia.org/wiki/University_of_New_South_Wales'
    }
  },
  uwa: {
    name: 'University of Western Australia',
    established: '1911',
    location: 'Perth, Australia',
    students: '25,000+',
    description: 'The University of Western Australia is Australia\'s fourth-oldest university, founded in 1911 and consistently ranked among the world\'s top 100 institutions. Located on a beautiful riverside campus in Crawley, Perth, UWA is a founding member of the Group of Eight — Australia\'s leading research universities. With over 25,000 students and a strong focus on research, innovation, and industry engagement, UWA offers programs across eight broad disciplinary areas spanning business, law, arts, engineering, computer science, science, health and medical sciences, and mathematics.',
    logo: 'https://coursera-university-assets.s3.amazonaws.com/fa/e5fc20724e11e5bf36bff635f1f3bb/UWA-Full-Ver-CMYK3.png',
    country: 'Australia',
    backgroundImage: 'https://www.assethub.uwa.edu.au/api/public/content/9e1796e52c1247739fbba90a2c51b771?v=d9afcfb7',
    socialLinks: {
      website: 'https://www.uwa.edu.au',
      instagram: 'https://www.instagram.com/uwa_uni',
      linkedin: 'https://www.linkedin.com/school/university-of-western-australia',
      facebook: 'https://www.facebook.com/universityofwesternaustralia',
      twitter: 'https://twitter.com/uniofwa',
      reddit: 'https://www.reddit.com/r/uwa',
      wikipedia: 'https://en.wikipedia.org/wiki/University_of_Western_Australia'
    }
  }
};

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
  const [isLoadingStats, setIsLoadingStats] = useState(false);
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
  
  const uniInfo = universityInfo[university];
  const universityName = uniInfo?.name || units[0]?.university || 'University';

  return (
    <div className={`min-h-screen relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
      {/* Full Page Cycling Background - REMOVED */}
      
      <Header />

      <main className="pt-20 md:pt-28 pb-10 md:pb-16 relative z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          
          {/* University Info Card */}
          <div className={`rounded-xl md:rounded-2xl overflow-hidden border shadow-xl ${
            theme === 'dark' 
              ? 'bg-slate-800 border-slate-700' 
              : 'bg-white border-gray-200'
          }`}>
            {/* Header with Background Image */}
            <div className="relative h-28 md:h-48 lg:h-56 overflow-hidden">
              {/* Background Image (if available) or Logo Background */}
              <div className="absolute inset-0">
                {uniInfo?.backgroundImage ? (
                  <Image
                    src={uniInfo.backgroundImage}
                    alt={`${universityName} campus`}
                    fill
                    className="object-cover blur-[2px]"
                  />
                ) : (
                  <Image
                    src={uniInfo?.logo || ''}
                    alt={`${universityName} logo`}
                    fill
                    className="object-cover opacity-10 scale-150 blur-[2px]"
                  />
                )}
              </div>
              
              {/* Dark Overlay for readability */}
              <div className={`absolute inset-0 ${
                theme === 'dark'
                  ? 'bg-black/50'
                  : 'bg-black/30'
              }`} />
              
              {/* Content Container */}
              <div className="absolute inset-0 flex items-center px-2 md:px-6 lg:px-8">
                <div className="flex items-center gap-2 md:gap-4 lg:gap-6">
                  {/* Logo Icon on Left */}
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 md:w-20 md:h-20 lg:w-28 lg:h-28 rounded-md md:rounded-lg lg:rounded-xl shadow-2xl overflow-hidden">
                      <Image
                        src={uniInfo?.logo || ''}
                        alt={`${universityName} logo`}
                        width={112}
                        height={112}
                        className="object-contain w-full h-full"
                      />
                    </div>
                  </div>
                  
                  {/* Text Content on Right */}
                  <div className="flex-grow">
                    <h1 className="text-sm md:text-2xl lg:text-3xl xl:text-4xl font-bold mb-0.5 md:mb-2 text-white drop-shadow-lg">
                      {universityName}
                    </h1>
                    <p className="text-sm lg:text-base text-white/90 drop-shadow-md mb-0 md:mb-1">
                      📍 {uniInfo?.location}
                    </p>
                    <p className="hidden md:block text-xs lg:text-sm text-white/80 drop-shadow-md">
                      {uniInfo?.country === 'Australia' ? '🇦🇺 Australia' : '🇳🇿 New Zealand'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Media Links - Bottom Right */}
              {uniInfo?.socialLinks && (
                <div className="absolute bottom-1 md:bottom-2 lg:bottom-3 xl:bottom-4 right-1 md:right-2 lg:right-3 xl:right-4 flex gap-1 md:gap-1.5 lg:gap-2">
                  {uniInfo.socialLinks.website && (
                    <a
                      href={uniInfo.socialLinks.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-6 h-6 md:w-9 md:h-9 lg:w-10 lg:h-10 xl:w-11 xl:h-11 rounded-md bg-white/95 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-all hover:scale-110 shadow-lg"
                      title="Website"
                    >
                      <svg className="w-3.5 h-3.5 md:w-5 md:h-5 lg:w-5.5 lg:h-5.5 xl:w-6 xl:h-6 text-gray-800" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                      </svg>
                    </a>
                  )}
                  {uniInfo.socialLinks.reddit && (
                    <a
                      href={uniInfo.socialLinks.reddit}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-6 h-6 md:w-9 md:h-9 lg:w-10 lg:h-10 xl:w-11 xl:h-11 rounded-md bg-white/95 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-all hover:scale-110 shadow-lg"
                      title="Reddit"
                    >
                      <svg className="w-3.5 h-3.5 md:w-5 md:h-5 lg:w-5.5 lg:h-5.5 xl:w-6 xl:h-6 text-gray-800" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
                      </svg>
                    </a>
                  )}
                </div>
              )}
            </div>
            
            {/* Content */}
            <div className="p-3 md:p-6 lg:p-8">
              {uniInfo && (
                <>
                  <p className={`text-xs md:text-sm lg:text-base mb-3 md:mb-6 line-clamp-2 md:line-clamp-none ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {uniInfo.description}
                  </p>
                  
                  {/* Stats Grid - Hidden on Mobile */}
                  <div className="hidden md:grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
                    <div className="text-center">
                      <div className={`text-xs lg:text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        🏛️ ESTABLISHED
                      </div>
                      <div className={`text-2xl lg:text-3xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {uniInfo.established}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className={`text-xs lg:text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        👥 STUDENTS
                      </div>
                      <div className={`text-2xl lg:text-3xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {uniInfo.students}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className={`text-xs lg:text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        📚 SUPPORTED UNITS
                      </div>
                      <div className={`text-2xl lg:text-3xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {units.length}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className={`text-xs lg:text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        🎓 SUPPORTED DEGREES
                      </div>
                      <div className={`text-2xl lg:text-3xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {degrees.length}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Supported Degrees */}
          <div className="mb-8 md:mb-12 mt-4 md:mt-5">
            <h2 className={`text-xl md:text-2xl lg:text-3xl font-bold mb-2 md:mb-4 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>
              Supported Degrees
            </h2>
            <p className={`mb-4 md:mb-6 text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {degrees.length} Degrees available
            </p>
            
            {degrees.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
                {degrees.map(degree => {
                  const degreeWithStats = degreeStats.find(d => d.slug === degree.slug);
                  const majorCount = degreeWithStats?.majorCount || 0;
                  
                  return (
                    <Link
                      key={degree.slug}
                      href={`/university/${university}/degree/${degree.slug}`}
                      className={`p-3 md:p-4 rounded-lg border transition-all hover:shadow-lg hover:scale-105 ${
                        theme === 'dark'
                          ? 'bg-slate-800 border-slate-700 hover:border-blue-500'
                          : 'bg-white border-gray-200 hover:border-blue-500'
                      }`}
                    >
                      <h3 className={`text-xs md:text-sm font-bold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {degree.name}
                      </h3>
                      <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Degree | {majorCount} Major{majorCount !== 1 ? 's' : ''}/Subject{majorCount !== 1 ? 's' : ''}
                      </p>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                No degrees available for this university yet.
              </p>
            )}
          </div>

          {/* Units & Reviews */}
          <div className="mt-6 md:mt-8">
            <h2 className={`text-xl md:text-2xl lg:text-3xl font-bold mb-2 md:mb-4 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>
              Units & Reviews
            </h2>
            <p className={`mb-4 md:mb-6 text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {searchTerm
                ? `Showing ${displayedUnits.length} of ${units.length} Units`
                : visibleCount >= sortedUnits.length
                  ? `Showing All ${sortedUnits.length} Units`
                  : `Showing top ${displayedUnits.length} of ${sortedUnits.length} Units`}
              {sortField ? ` • Sorted by ${sortField === 'reviews' ? 'most reviews' : sortField === 'rating' ? 'highest rating' : 'most resources'} ${sortDir === 'asc' ? '↑' : '↓'}` : ''}
            </p>

            {/* Search + Sort row */}
            <div className="mb-4 md:mb-6 flex flex-wrap gap-2 md:gap-3 items-center">
              {/* Search — takes remaining space but not full width */}
              <input
                type="text"
                placeholder="Search units by code or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`flex-1 min-w-[160px] max-w-xs px-3 md:px-4 py-2 md:py-2.5 rounded-lg border text-sm ${
                  theme === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                } outline-none transition-all`}
              />

              {/* Sort by field */}
              <div className="relative shrink-0">
                <select
                  value={sortField}
                  onChange={(e) => setSortField(e.target.value as typeof sortField)}
                  className={`appearance-none w-[170px] pl-3 pr-8 py-2 md:py-2.5 rounded-lg border text-sm cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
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
                  className={`appearance-none w-[150px] pl-3 pr-8 py-2 md:py-2.5 rounded-lg border text-sm cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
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

            {units.length > 0 ? (
              <>
                {/* Loading Skeleton - Show while fetching review stats */}
                {isLoadingStats && Object.keys(unitReviewCounts).length === 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-2 gap-2 md:gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                      <div
                        key={i}
                        className={`p-6 rounded-lg border animate-pulse ${
                          theme === 'dark'
                            ? 'bg-slate-800 border-slate-700'
                            : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className={`h-6 rounded mb-3 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`} />
                        <div className={`h-4 rounded mb-2 w-3/4 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`} />
                        <div className={`h-4 rounded w-1/2 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`} />
                      </div>
                    ))}
                  </div>
                ) : (
                  /* Units Grid - 2 columns */
                  <>
                    {displayedUnits.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-2 gap-2 md:gap-6">
                        {displayedUnits.map(unit => {
                          const reviewData = unitReviewCounts[unit.code];
                          const reviewCount = reviewData?.count || 0;
                          const avgRating = reviewData?.avgRating || 0;
                          const academicsRating = reviewData?.academicsRating || 0;
                          const studentExperienceRating = reviewData?.studentExperienceRating || 0;

                          return (
                            <UnitCard
                              key={unit.id}
                              unit={unit}
                              universitySlug={university}
                              reviewCount={reviewCount}
                              averageRating={avgRating}
                              academicsRating={academicsRating}
                              studentExperienceRating={studentExperienceRating}
                              resourceCount={unitResourceCounts[unit.code] || 0}
                            />
                          );
                        })}
                      </div>
                    )}
                  </>
                )}

                {displayedUnits.length === 0 && searchTerm && (
                  <div className="text-center py-12">
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                      No units found matching &quot;{searchTerm}&quot;.
                    </p>
                  </div>
                )}
                
                {/* Show More / Show Less buttons */}
                {!searchTerm && (visibleCount < sortedUnits.length || visibleCount > 6) && (
                  <div className="text-center mt-8">
                    <div className="flex gap-4 justify-center">
                      {/* Show More Button (adds 6 units) */}
                      {visibleCount < sortedUnits.length && (
                        <button
                          onClick={() => setVisibleCount(prev => prev + 6)}
                          className={`px-6 py-3 rounded-lg font-medium transition-all cursor-pointer ${
                            theme === 'dark'
                              ? 'bg-blue-600 hover:bg-blue-700 text-white'
                              : 'bg-blue-600 hover:bg-blue-700 text-white'
                          }`}
                        >
                          Show More Units
                        </button>
                      )}
                      
                      {/* Show Less Button (removes 6 units) */}
                      {visibleCount > 6 && (
                        <button
                          onClick={() => setVisibleCount(prev => Math.max(6, prev - 6))}
                          className={`px-6 py-3 rounded-lg font-medium transition-all cursor-pointer ${
                            theme === 'dark'
                              ? 'bg-slate-700 hover:bg-slate-600 text-white'
                              : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                          }`}
                        >
                          Show Less
                        </button>
                      )}
                    </div>
                    <p className={`text-sm mt-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Showing {displayedUnits.length} of {sortedUnits.length} units
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                No units available for this university yet.
              </p>
            )}
          </div>

          {/* University Statistics Section */}
          <div className={`mt-8 md:mt-16 mb-6 md:mb-12 rounded-lg md:rounded-2xl overflow-hidden border shadow-md md:shadow-xl ${
            theme === 'dark' 
              ? 'bg-slate-800 border-slate-700' 
              : 'bg-white border-gray-200'
          }`}>
            <div className={`p-3 md:p-6 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}>
              <h2 className={`text-base md:text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                University Statistics
              </h2>
              <p className={`text-sm mt-0.5 md:mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Unit and review breakdown by degree
              </p>
            </div>
            
            <div className="p-3 md:p-6">
              {/* Degree Stats Grid - 4 per row on mobile */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 md:gap-4 mb-3 md:mb-6">
                {degreeStats.map(stat => (
                  <div
                    key={stat.slug}
                    className={`p-1.5 md:p-4 rounded-md md:rounded-lg border ${
                      theme === 'dark'
                        ? 'bg-slate-900 border-slate-700'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <h3 className={`font-semibold mb-1 md:mb-3 text-xs md:text-sm truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {stat.name}
                    </h3>
                    <div className="grid grid-cols-2 gap-1 md:gap-3">
                      <div>
                        <div className={`text-xs font-medium mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          📚 UNITS
                        </div>
                        <div className={`text-sm md:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          {stat.unitCount}
                        </div>
                      </div>
                      <div>
                        <div className={`text-xs font-medium mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          ⭐ REVIEWS
                        </div>
                        <div className={`text-sm md:text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                          {stat.reviewCount}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Stats */}
              <div className={`p-3 md:p-6 rounded-lg md:rounded-xl border md:border-2 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-500/30'
                  : 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300'
              }`}>
                <h3 className={`text-sm md:text-lg font-bold mb-2 md:mb-4 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {universityName} Totals
                </h3>
                <div className="grid grid-cols-2 gap-3 md:gap-6">
                  <div className="text-center">
                    <div className={`text-xs md:text-sm font-semibold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      📚 TOTAL UNITS
                    </div>
                    <div className={`text-2xl md:text-5xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      {totalUnits}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className={`text-xs md:text-sm font-semibold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      ⭐ TOTAL REVIEWS
                    </div>
                    <div className={`text-2xl md:text-5xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                      {totalReviews}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          </div>
        </main>
        {/* Ad — above footer */}
        <AdUnit slot="9606330226" className="max-w-6xl mx-auto px-4 py-6" />
        <Footer />
    </div>
  );
}
