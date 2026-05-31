'use client';

import { useState, useEffect, useRef } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { searchUnits, searchUniversities, getTotalUnits, Unit, University } from '@/lib/units-data';
import CountUp from '@/components/CountUp';
import LogoAnimation from '@/components/LogoAnimation';
import { motion } from 'motion/react';

export default function Hero() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages } = useBackground();
  
  const [searchType, setSearchType] = useState<'units' | 'universities'>('units');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Unit[]>([]);
  const [universityResults, setUniversityResults] = useState<University[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [showAnimation, setShowAnimation] = useState(false);
  const [totalReviews, setTotalReviews] = useState(0);
  const [totalResources, setTotalResources] = useState(0);

  // Fetch total reviews and resources from API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [reviewsRes, resourcesRes] = await Promise.all([
          fetch('/api/reviews/stats/total'),
          fetch('/api/resources/stats/total'),
        ]);
        if (reviewsRes.ok) {
          const data = await reviewsRes.json();
          setTotalReviews(data.total || 0);
        }
        if (resourcesRes.ok) {
          const data = await resourcesRes.json();
          setTotalResources(data.total || 0);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, []);

  // Handle clicks outside dropdown to close it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update search results when query changes (only while typing)
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      if (searchType === 'units') {
        const results = searchUnits(searchQuery, 3);
        setSearchResults(results);
        setUniversityResults([]);
        setShowDropdown(results.length > 0);
      } else {
        const results = searchUniversities(searchQuery, 3);
        setUniversityResults(results);
        setSearchResults([]);
        setShowDropdown(results.length > 0);
      }
    } else {
      setSearchResults([]);
      setUniversityResults([]);
      setShowDropdown(false);
    }
  }, [searchQuery, searchType]);

  const stats = [
    { value: '3', label: 'Universities' },
    { value: '0', label: 'Units Reviewed' },
    { value: '0', label: 'Student Reviews' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Secret admin access
    if (searchQuery.toUpperCase() === 'ADMINPAGE') {
      router.push('/admin');
      setSearchQuery('');
      setShowDropdown(false);
      return;
    }
    
    if (searchType === 'universities') {
      // If there are university results, navigate to the first one
      if (universityResults.length > 0) {
        handleUniversityClick(universityResults[0]);
      } else {
        router.push('/universities');
      }
    } else if (searchQuery.trim()) {
      // If there are search results, navigate to the first one
      if (searchResults.length > 0) {
        handleUnitClick(searchResults[0]);
      }
    }
  };

  const handleUnitClick = (unit: Unit) => {
    router.push(`/university/${unit.universitySlug}/unit/${unit.id}`);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const handleUniversityClick = (university: University) => {
    router.push(`/university/${university.slug}`);
    setSearchQuery('');
    setShowDropdown(false);
  };

  return (
    <div className={`min-h-[85vh] md:min-h-screen relative overflow-hidden max-w-full ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-cyan-50 via-purple-50 to-pink-50'}`}>
      {/* Background Image Slideshow */}
      <div className="absolute inset-0">
        {backgroundImages.map((imageUrl, index) => (
          <div
            key={index}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
              index === currentImageIndex ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: `url(${imageUrl})`,
              transform: 'scale(1.1)'
            }}
          ></div>
        ))}
        {/* Overlay for better text readability */}
        <div className={`absolute inset-0 ${theme === 'dark' ? 'bg-black/30' : ''}`}></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[85vh] md:h-screen px-4 md:px-6 pt-16 md:pt-12 pb-8 md:pb-0 text-center max-w-full overflow-x-hidden">
        {/* Main Heading with Cycling Text */}
        <div className="mb-2 md:mb-0 w-full flex items-center justify-center -mt-6 md:-mt-10 lg:-mt-16">
          <div className="relative h-[80px] md:h-[130px] lg:h-[150px] flex items-center justify-center overflow-visible">
            {showAnimation ? (
              <LogoAnimation 
                className="text-3xl md:text-5xl lg:text-7xl" 
                onComplete={() => setShowAnimation(false)} 
              />
            ) : (
              <div className="flex items-center justify-center gap-1 md:gap-2 lg:gap-3 text-3xl md:text-5xl lg:text-7xl font-bold leading-none">
                <div className="flex items-center relative" style={{ paddingLeft: '1.6em' }}>
                  <div className="absolute left-0 top-0 bottom-0 flex items-center">
                    <img src="/RMULogoFinale.png" alt="Logo" className="w-[1.3em] h-[1.3em] object-contain" />
                  </div>
                  <div className={`flex items-baseline whitespace-nowrap ${theme === 'dark' ? '' : 'bg-white/80 backdrop-blur-sm px-2 md:px-3 py-0.5 md:py-1 rounded-lg md:rounded-xl'}`}>
                    <span className={`${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>RateMy</span>
                    <span className="text-blue-600">Units.com</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tagline */}
        <p className={`text-xs md:text-sm lg:text-base mb-4 md:mb-6 lg:mb-7 max-w-2xl px-4 ${theme === 'dark' ? 'text-white/90' : 'text-black font-medium'}`}>
          Plan your future education, with past student experience.
        </p>

        {/* Search Box */}
        <div className={`w-full max-w-2xl mb-4 md:mb-8 lg:mb-10 rounded-lg md:rounded-xl lg:rounded-2xl shadow-xl border p-3 md:p-4 lg:p-6 relative z-50 ${
          theme === 'dark'
            ? 'bg-slate-800/90 border-white/10'
            : 'bg-white/90 border-white/30'
        }`}>
          {/* Search Type Toggle - Futuristic Design */}
          <div className="flex justify-center mb-3 md:mb-4 lg:mb-6">
            <div className={`relative flex p-1 rounded-lg overflow-hidden w-64 md:w-72 ${
              theme === 'dark' 
                ? 'bg-slate-950/50 border border-slate-700/50' 
                : 'bg-gray-100/50 border border-gray-200/50'
            }`}>
              {(['units', 'universities'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setSearchType(type)}
                  className={`relative flex-1 py-1.5 md:py-2 lg:py-2.5 rounded-md text-xs md:text-sm font-medium transition-colors duration-200 z-10 cursor-pointer ${
                    searchType === type
                      ? 'text-white'
                      : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-gray-500 hover:text-gray-700')
                  }`}
                >
                  <span className="relative z-10">{type === 'units' ? 'Units' : 'University'}</span>
                  {searchType === type && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 rounded-md -z-0 bg-blue-600"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative z-[60]" ref={searchRef}>
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchType === 'units' ? 'Search for unit codes or unit names' : 'Search for Universities...'}
                className={`flex-1 px-3 md:px-4 lg:px-5 py-2 md:py-2.5 lg:py-3 rounded-lg md:rounded-xl text-sm md:text-base border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 md:px-6 py-2 md:py-2.5 lg:py-3 rounded-lg md:rounded-xl font-medium transition-colors text-sm md:text-base cursor-pointer whitespace-nowrap"
              >
                Search
              </button>
            </form>

            {/* Search Results Dropdown */}
            {showDropdown && (
              <div className={`absolute left-0 right-0 mt-1 md:mt-2 rounded-lg md:rounded-xl shadow-2xl border overflow-hidden z-[60] max-h-[50vh] md:max-h-[60vh] overflow-y-auto ${
                theme === 'dark'
                  ? 'bg-slate-800 border-slate-700'
                  : 'bg-white border-gray-200'
              }`}>
                {searchType === 'units' && searchResults.map((unit) => (
                  <button
                    key={unit.id}
                    onClick={() => handleUnitClick(unit)}
                    className={`w-full text-left px-3 md:px-4 lg:px-5 py-2 md:py-3 transition-colors border-b last:border-b-0 cursor-pointer ${
                      theme === 'dark'
                        ? 'border-slate-700 hover:bg-slate-700'
                        : 'border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    <div className={`font-semibold text-xs md:text-sm lg:text-base ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {unit.code}: {unit.name}
                    </div>
                    <div className={`text-[10px] md:text-xs lg:text-sm mt-0.5 md:mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {unit.university} | {unit.faculty}
                    </div>
                  </button>
                ))}
                {searchType === 'universities' && universityResults.map((university) => (
                  <button
                    key={university.slug}
                    onClick={() => handleUniversityClick(university)}
                    className={`w-full text-left px-3 md:px-4 lg:px-5 py-2 md:py-3 transition-colors border-b last:border-b-0 cursor-pointer ${
                      theme === 'dark'
                        ? 'border-slate-700 hover:bg-slate-700'
                        : 'border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    <div className={`font-semibold text-xs md:text-sm lg:text-base ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {university.name}
                    </div>
                    <div className={`text-[10px] md:text-xs lg:text-sm mt-0.5 md:mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {university.location}, {university.country}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className={`text-xs mt-2 md:mt-3 lg:mt-4 text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {searchType === 'universities' 
              ? 'Find your university'
              : 'Search units and courses'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 lg:gap-6 mb-4 md:mb-8 lg:mb-10 w-full max-w-4xl px-2 md:px-4">
          {[
            { number: 3, emoji: '🎓', label: 'Universities' },
            { number: getTotalUnits(), emoji: '📚', label: 'Units Covered' },
            { number: totalReviews, emoji: '✅', label: 'Student Reviews' },
            { number: totalResources, emoji: '📂', label: 'Resources Shared' },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-lg md:rounded-xl lg:rounded-2xl p-2 md:p-4 lg:p-5 shadow-xl border ${
                theme === 'dark'
                  ? 'bg-white/20 border-white/20'
                  : 'bg-white/90 border-white/60'
              }`}
            >
              <div className={`text-lg md:text-2xl lg:text-3xl xl:text-4xl font-bold mb-0.5 md:mb-1 flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                <span className="text-base md:text-xl lg:text-2xl xl:text-3xl">{stat.emoji}</span>
                <CountUp 
                  to={stat.number} 
                  duration={5}
                  delay={0.2}
                  separator=","
                  className={theme === 'dark' ? 'text-white' : 'text-gray-900'}
                />
              </div>
              <div className={`text-[10px] md:text-xs lg:text-sm xl:text-base font-medium ${theme === 'dark' ? 'text-white/80' : 'text-gray-700'}`}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Button - Floating */}
        <Link
          href="/universities"
          className={`px-5 md:px-6 lg:px-8 py-2.5 md:py-3 lg:py-3.5 rounded-lg md:rounded-xl font-semibold transition-all duration-300 hover:scale-105 shadow-lg text-sm md:text-base ${
            theme === 'dark'
              ? 'bg-white text-blue-900 hover:bg-gray-100'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          Browse Universities
        </Link>
      </div>
    </div>
  );
}
