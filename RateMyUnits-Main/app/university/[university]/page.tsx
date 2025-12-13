'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import UnitCard from '@/components/UnitCard';
import { useTheme } from '@/contexts/ThemeContext';
import { getAllUnitsSync } from '@/lib/units-data';
import { usydDegrees, usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaDegrees, uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { unswDegrees, unswMajorsByDegree } from '@/lib/data/unsw-units';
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
    description: 'Ranked #18 in the QS World University Rankings 2025, the University of Sydney is Australia\'s oldest university (founded 1850) and consistently ranks among the world\'s top institutions. Located in the heart of Sydney across multiple campuses including Camperdown/Darlington, Cumberland, and Camden, the university is renowned for its historic sandstone architecture, world-class research facilities, and strong industry connections. With over 400 areas of study and a vibrant student community of 75,000, including 30,000+ international students from 170 countries, USYD offers an exceptional educational experience in one of the world\'s most liveable cities.',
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
    description: 'Ranked #65 in the QS World University Rankings 2025, the University of Auckland is New Zealand\'s largest and highest-ranked university. Established in 1883 and situated across five campuses (City, Grafton, Newmarket, Epsom, and Tai Tokerau), UoA is located in Auckland, the country\'s most diverse and cosmopolitan city. Home to over 43,000 students including 10,000+ international students from more than 120 countries, the university is recognized for its research excellence, innovative teaching methods, and strong Pacific focus. With eight faculties and two large research institutes, UoA offers comprehensive programs across arts, business, engineering, medical and health sciences, creative arts, law, and sciences.',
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
    description: 'Ranked #19 in the QS World University Rankings 2025, UNSW Sydney is a world-leading research and teaching university renowned for its science, technology, engineering, business, and law programs. Founded in 1949 as a founding member of Australia\'s prestigious Group of Eight, UNSW is committed to advancing knowledge and solving real-world problems through innovative research and education. Located across three campuses in Sydney\'s eastern suburbs (Kensington, Paddington) and Canberra (ADFA), the university serves over 64,000 students, including 22,000+ international students from 130+ countries. UNSW is particularly recognized for its strong industry partnerships, entrepreneurial culture, and graduate employability outcomes.',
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
  }
};

const degreeMapsByUni: Record<string, Record<string, string>> = {
  'usyd': usydDegrees,
  'uoa': uoaDegrees,
  'unsw': unswDegrees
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
  const [unitReviewCounts, setUnitReviewCounts] = useState<Record<string, { 
    count: number; 
    avgRating: number;
    academicsRating: number;
    studentExperienceRating: number;
  }>>({});
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  
  // Fetch review counts only for displayed units (optimized for performance)
  useEffect(() => {
    const fetchReviewCounts = async () => {
      if (units.length === 0) {
        return;
      }

      setIsLoadingStats(true);
      try {
        // Only fetch stats for the units we're actually displaying (top 20 max)
        const unitsToFetch = searchTerm ? units : units.slice(0, 20);
        const unitCodes = unitsToFetch.map(u => u.code);
        
        const response = await fetch('/api/reviews/stats/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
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
  }, [units.length, searchTerm]);
  
  // Filter units by search
  const filteredUnits = units.filter(unit => {
    const matchesSearch = unit.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         unit.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });
  
  // Sort by review count (descending), then alphabetically by code
  const sortedUnits = [...filteredUnits].sort((a, b) => {
    const aReviews = unitReviewCounts[a.code]?.count || 0;
    const bReviews = unitReviewCounts[b.code]?.count || 0;
    
    // First sort by review count (higher first)
    if (bReviews !== aReviews) {
      return bReviews - aReviews;
    }
    
    // If same review count, sort alphabetically by code
    return a.code.localeCompare(b.code);
  });
  
  // Show only visible count unless searching (then show all)
  const displayLimit = searchTerm ? sortedUnits.length : visibleCount;
  const displayedUnits = sortedUnits.slice(0, displayLimit);

  // Calculate statistics per degree (memoized for performance)
  const majorMapsByUni: Record<string, Record<string, string[]>> = {
    'usyd': usydMajorsByDegree,
    'uoa': uoaMajorsByDegree,
    'unsw': unswMajorsByDegree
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
      {/* Full Page Cycling Background - Smooth transitions like Hero */}
      <>
        <div className="fixed inset-0 z-0">
          {backgroundImages.map((imageUrl, index) => (
            <div
              key={index}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
                index === currentImageIndex ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                backgroundImage: `url(${imageUrl})`,
                filter: 'blur(2px)',
                transform: 'scale(1.1)'
              }}
            />
          ))}
        </div>
        <div className={`fixed inset-0 z-0 ${
          theme === 'dark' 
            ? 'bg-slate-950/85' 
            : 'bg-white/85'
        }`} />
      </>
      
      <div className="relative z-10">
        <Header />
        <main className="pt-28 pb-16">
          <div className="max-w-7xl mx-auto px-8">
          
          {/* University Info Card */}
          <div className={`rounded-2xl overflow-hidden border shadow-xl ${
            theme === 'dark' 
              ? 'bg-slate-800 border-slate-700' 
              : 'bg-white border-gray-200'
          }`}>
            {/* Header with Background Image */}
            <div className="relative h-56 overflow-hidden">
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
              <div className="absolute inset-0 flex items-center px-8">
                <div className="flex items-center gap-6">
                  {/* Logo Icon on Left */}
                  <div className="flex-shrink-0">
                    <div className="w-28 h-28 rounded-xl shadow-2xl overflow-hidden">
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
                    <h1 className="text-4xl font-bold mb-2 text-white drop-shadow-lg">
                      {universityName}
                    </h1>
                    <p className="text-base text-white/90 drop-shadow-md mb-1">
                      📍 {uniInfo?.location}
                    </p>
                    <p className="text-sm text-white/80 drop-shadow-md">
                      {uniInfo?.country === 'Australia' ? '🇦🇺 Australia' : '🇳🇿 New Zealand'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Media Links - Bottom Right */}
              {uniInfo?.socialLinks && (
                <div className="absolute bottom-4 right-4 flex gap-2">
                  {uniInfo.socialLinks.website && (
                    <a
                      href={uniInfo.socialLinks.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-all hover:scale-110 shadow-lg"
                      title="Website"
                    >
                      <svg className="w-5 h-5 text-gray-800" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                      </svg>
                    </a>
                  )}
                  {uniInfo.socialLinks.instagram && (
                    <a
                      href={uniInfo.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-all hover:scale-110 shadow-lg"
                      title="Instagram"
                    >
                      <svg className="w-5 h-5 text-gray-800" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                      </svg>
                    </a>
                  )}
                  {uniInfo.socialLinks.linkedin && (
                    <a
                      href={uniInfo.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-all hover:scale-110 shadow-lg"
                      title="LinkedIn"
                    >
                      <svg className="w-5 h-5 text-gray-800" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                    </a>
                  )}
                  {uniInfo.socialLinks.facebook && (
                    <a
                      href={uniInfo.socialLinks.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-all hover:scale-110 shadow-lg"
                      title="Facebook"
                    >
                      <svg className="w-5 h-5 text-gray-800" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                    </a>
                  )}
                  {uniInfo.socialLinks.twitter && (
                    <a
                      href={uniInfo.socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-all hover:scale-110 shadow-lg"
                      title="Twitter / X"
                    >
                      <svg className="w-5 h-5 text-gray-800" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    </a>
                  )}
                  {uniInfo.socialLinks.reddit && (
                    <a
                      href={uniInfo.socialLinks.reddit}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-all hover:scale-110 shadow-lg"
                      title="Reddit"
                    >
                      <svg className="w-5 h-5 text-gray-800" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
                      </svg>
                    </a>
                  )}
                  {uniInfo.socialLinks.wikipedia && (
                    <a
                      href={uniInfo.socialLinks.wikipedia}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-all hover:scale-110 shadow-lg"
                      title="Wikipedia"
                    >
                      <span className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Georgia, serif' }}>W</span>
                    </a>
                  )}
                </div>
              )}
            </div>
            
            {/* Content */}
            <div className="p-8">
              {uniInfo && (
                <>
                  <p className={`text-base mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {uniInfo.description}
                  </p>
                  
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        🏛️ ESTABLISHED
                      </div>
                      <div className={`text-3xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {uniInfo.established}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        👥 STUDENTS
                      </div>
                      <div className={`text-3xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {uniInfo.students}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        📚 SUPPORTED UNITS
                      </div>
                      <div className={`text-3xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {units.length}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        🎓 SUPPORTED DEGREES
                      </div>
                      <div className={`text-3xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {degrees.length}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Supported Degrees */}
          <div className="mb-12 mt-5">
            <h2 className={`text-3xl font-bold mb-4 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>
              Supported Degrees
            </h2>
            <p className={`mb-6 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {degrees.length} Degrees available
            </p>
            
            {degrees.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {degrees.map(degree => {
                  const degreeWithStats = degreeStats.find(d => d.slug === degree.slug);
                  const majorCount = degreeWithStats?.majorCount || 0;
                  
                  return (
                    <Link
                      key={degree.slug}
                      href={`/university/${university}/degree/${degree.slug}`}
                      className={`p-4 rounded-lg border transition-all hover:shadow-lg hover:scale-105 ${
                        theme === 'dark'
                          ? 'bg-slate-800 border-slate-700 hover:border-blue-500'
                          : 'bg-white border-gray-200 hover:border-blue-500'
                      }`}
                    >
                      <h3 className={`text-sm font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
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
          <div className="mt-8">
            <h2 className={`text-3xl font-bold mb-4 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>
              Units & Reviews
            </h2>
            <p className={`mb-6 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {searchTerm 
                ? `Showing ${displayedUnits.length} of ${units.length} Units • Sorted by reviews` 
                : visibleCount >= sortedUnits.length
                  ? `Showing All ${sortedUnits.length} Units • Sorted by reviews`
                  : `Showing Top ${displayedUnits.length} of ${sortedUnits.length} Units • Sorted by reviews`}
            </p>
            
            {/* Search */}
            <div className="mb-6">
              <input
                type="text"
                placeholder="Search units by code or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                } outline-none transition-all`}
              />
            </div>

            {units.length > 0 ? (
              <>
                {/* Loading Skeleton - Show while fetching review stats */}
                {isLoadingStats && Object.keys(unitReviewCounts).length === 0 ? (
                  <div className="grid md:grid-cols-2 gap-6">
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
                      <div className="grid md:grid-cols-2 gap-6">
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
          <div className={`mt-16 mb-12 rounded-2xl overflow-hidden border shadow-xl ${
            theme === 'dark' 
              ? 'bg-slate-800 border-slate-700' 
              : 'bg-white border-gray-200'
          }`}>
            <div className={`p-6 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}>
              <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                University Statistics
              </h2>
              <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Unit and review breakdown by degree
              </p>
            </div>
            
            <div className="p-6">
              {/* Degree Stats Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {degreeStats.map(stat => (
                  <div
                    key={stat.slug}
                    className={`p-4 rounded-lg border ${
                      theme === 'dark'
                        ? 'bg-slate-900 border-slate-700'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <h3 className={`font-semibold mb-3 text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {stat.name}
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className={`text-xs font-medium mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          📚 UNITS
                        </div>
                        <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                          {stat.unitCount}
                        </div>
                      </div>
                      <div>
                        <div className={`text-xs font-medium mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          ⭐ REVIEWS
                        </div>
                        <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                          {stat.reviewCount}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Stats */}
              <div className={`p-6 rounded-xl border-2 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-500/30'
                  : 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300'
              }`}>
                <h3 className={`text-lg font-bold mb-4 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {universityName} Totals
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      📚 TOTAL UNITS
                    </div>
                    <div className={`text-5xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      {totalUnits}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      ⭐ TOTAL REVIEWS
                    </div>
                    <div className={`text-5xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                      {totalReviews}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
