'use client';

import { useState, useEffect, useRef } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { searchUnits, searchUniversities, getTotalUnits, Unit, University } from '@/lib/units-data';
import CountUp from '@/components/CountUp';
import RotatingText from '@/components/RotatingText';
import { motion } from 'motion/react';

export default function Hero() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages } = useBackground();
  
  const allWords = [
    { word: 'Units', flag: '🇦🇺🇳🇿' },
    { word: 'Course', flag: '🇺🇸🇨🇦' },
    { word: 'Class', flag: '🇺🇸🇨🇦' },
    { word: 'Module', flag: '🇬🇧' },
    { word: 'Paper', flag: '🇳🇿' },
    { word: 'Cours', flag: '🇫🇷' },
    { word: 'Kurs', flag: '🇩🇪🇳🇴🇸🇪' },
    { word: 'Curso', flag: '🇪🇸🇲🇽🇨🇴🇦🇷' },
    { word: 'Disciplina', flag: '🇵🇹🇧🇷' },
    { word: 'Corso', flag: '🇮🇹' },
    { word: 'Vak', flag: '🇳🇱' },
    { word: 'Przedmiot', flag: '🇵🇱' },
    { word: 'Дисциплина', flag: '🇷🇺' },
    { word: 'पाठ्यक्रम', flag: '🇮🇳' },
    { word: 'பாடம்', flag: '🇮🇳' },
    { word: '课程', flag: '🇨🇳' },
    { word: '課程', flag: '🇹🇼🇭🇰' },
    { word: 'モジュール', flag: '🇯🇵' },
    { word: '학과목', flag: '🇰🇷' },
    { word: 'รายวิชา', flag: '🇹🇭' },
    { word: 'Ders', flag: '🇹🇷' },
    { word: 'Môn học', flag: '🇻🇳' },
    { word: 'Μάθημα', flag: '🇬🇷' },
    { word: 'Kursus', flag: '🇲🇾' },
    { word: 'Kurssi', flag: '🇫🇮' },
    { word: 'Somo', flag: '🇰🇪🇹🇿' },
    { word: 'Cursus', flag: '🇧🇪🇳🇱' },
    { word: 'Emne', flag: '🇩🇰🇳🇴' },
    { word: 'Matéria', flag: '🇧🇷🇵🇹' },
    { word: 'Modulo', flag: '🇵🇭🇮🇹🇪🇸' },
    { word: 'Modul', flag: '🇷🇴🇩🇪🇨🇿🇩🇰🇸🇮' },
    { word: 'Aihe', flag: '🇫🇮' },
    { word: 'Predmet', flag: '🇷🇸🇭🇷🇸🇮🇧🇦' },
    { word: 'Asignatura', flag: '🇪🇸🇨🇱🇦🇷' },
    { word: 'Oppiaine', flag: '🇫🇮' },
    { word: 'เรียน', flag: '🇹🇭' }
  ];

  // Shuffle all words except the first one (Units), keep Units at the start - only once on mount
  const [wordTexts] = useState(() => {
    const shuffled = [...allWords];
    for (let i = shuffled.length - 1; i > 1; i--) {
      const j = Math.floor(Math.random() * (i - 1)) + 1; // Start from index 1 to preserve first element
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.map(w => `${w.word} ${w.flag}`);
  });

  const [searchType, setSearchType] = useState<'units' | 'universities'>('units');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Unit[]>([]);
  const [universityResults, setUniversityResults] = useState<University[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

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
    <div className={`min-h-screen relative overflow-hidden max-w-full ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-cyan-50 via-purple-50 to-pink-50'}`}>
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
        <div className={`absolute inset-0 ${theme === 'dark' ? 'bg-black/30' : 'bg-white/30'}`}></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-screen px-6 pt-12 text-center max-w-full overflow-x-hidden">
        {/* Main Heading with Cycling Text */}
  <div className="mb-0 w-full flex items-center justify-center">
          <div className="relative h-[130px] md:h-[150px] flex items-center justify-center overflow-visible">
            <motion.h1
              className={`flex items-center justify-center gap-2 md:gap-3 text-5xl md:text-7xl font-bold leading-none ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
              layout
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              <motion.span layout>RateMy</motion.span>
              <RotatingText
                texts={wordTexts}
                mainClassName="px-3 py-1 bg-blue-600 text-white rounded-lg justify-center"
                staggerFrom="first"
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-120%", opacity: 0 }}
                staggerDuration={0.025}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                rotationInterval={8000}
              />
            </motion.h1>
          </div>
        </div>

        {/* Tagline */}
        <p className={`text-sm md:text-base lg:text-lg mb-6 md:mb-7 max-w-2xl px-4 ${theme === 'dark' ? 'text-white/90' : 'text-gray-700'}`}>
          Plan your future education, with past student experience.
        </p>

        {/* Search Box */}
        <div className={`w-full max-w-2xl mb-8 md:mb-10 rounded-xl md:rounded-2xl shadow-xl border p-4 md:p-6 relative z-50 ${
          theme === 'dark'
            ? 'bg-slate-800/90 border-white/10'
            : 'bg-white/90 border-white/30'
        }`}>
          {/* Search Type Toggle */}
          <div className="flex justify-center gap-2 md:gap-3 mb-4 md:mb-5">
            <button
              onClick={() => setSearchType('units')}
              className={`px-4 md:px-6 py-2 rounded-lg font-medium transition-colors text-xs md:text-sm cursor-pointer ${
                searchType === 'units'
                  ? 'bg-blue-600 text-white'
                  : theme === 'dark'
                  ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Units
            </button>
            <button
              onClick={() => setSearchType('universities')}
              className={`px-4 md:px-6 py-2 rounded-lg font-medium transition-colors text-xs md:text-sm cursor-pointer ${
                searchType === 'universities'
                  ? 'bg-blue-600 text-white'
                  : theme === 'dark'
                  ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              University
            </button>
          </div>

          {/* Search Input */}
          <div className="relative z-[60]" ref={searchRef}>
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-2 md:gap-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search for ${searchType === 'units' ? 'units' : searchType}...`}
                className={`flex-1 px-4 md:px-5 py-2.5 md:py-3 rounded-lg md:rounded-xl text-sm md:text-base border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 md:py-3 rounded-lg md:rounded-xl font-medium transition-colors text-sm md:text-base cursor-pointer whitespace-nowrap"
              >
                Search
              </button>
            </form>

            {/* Search Results Dropdown */}
            {showDropdown && (
              <div className={`absolute left-0 right-0 mt-2 rounded-lg md:rounded-xl shadow-2xl border overflow-hidden z-[1000] max-h-[60vh] overflow-y-auto ${
                theme === 'dark'
                  ? 'bg-slate-800 border-slate-700'
                  : 'bg-white border-gray-200'
              }`}>
                {searchType === 'units' && searchResults.map((unit) => (
                  <button
                    key={unit.id}
                    onClick={() => handleUnitClick(unit)}
                    className={`w-full text-left px-4 md:px-5 py-3 transition-colors border-b last:border-b-0 cursor-pointer ${
                      theme === 'dark'
                        ? 'border-slate-700 hover:bg-slate-700'
                        : 'border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    <div className={`font-semibold text-sm md:text-base ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {unit.code}: {unit.name}
                    </div>
                    <div className={`text-xs md:text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {unit.university} | {unit.faculty}
                    </div>
                  </button>
                ))}
                {searchType === 'universities' && universityResults.map((university) => (
                  <button
                    key={university.slug}
                    onClick={() => handleUniversityClick(university)}
                    className={`w-full text-left px-4 md:px-5 py-3 transition-colors border-b last:border-b-0 cursor-pointer ${
                      theme === 'dark'
                        ? 'border-slate-700 hover:bg-slate-700'
                        : 'border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    <div className={`font-semibold text-sm md:text-base ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {university.name}
                    </div>
                    <div className={`text-xs md:text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {university.location}, {university.country}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className={`text-xs mt-3 md:mt-4 text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {searchType === 'universities' 
              ? 'Find universities in AU & NZ'
              : 'Search units and courses'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-10 w-full max-w-3xl px-4">
          {[
            { number: 3, emoji: '🎓', label: 'Universities' },
            { number: getTotalUnits(), emoji: '📚', label: 'Units Covered' },
            { number: 0, emoji: '✅', label: 'Student Reviews' }
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-xl md:rounded-2xl p-4 md:p-5 shadow-xl border ${
                theme === 'dark'
                  ? 'bg-white/20 border-white/20'
                  : 'bg-white/90 border-white/60'
              }`}
            >
              <div className={`text-2xl md:text-3xl lg:text-4xl font-bold mb-1 flex items-center justify-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                <span className="text-xl md:text-2xl lg:text-3xl">{stat.emoji}</span>
                <CountUp 
                  to={stat.number} 
                  duration={2.5}
                  separator=","
                  className={theme === 'dark' ? 'text-white' : 'text-gray-900'}
                />
              </div>
              <div className={`text-xs md:text-sm lg:text-base font-medium ${theme === 'dark' ? 'text-white/80' : 'text-gray-700'}`}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Button - Floating */}
        <Link
          href="/universities"
          className={`px-6 md:px-8 py-3 md:py-3.5 rounded-lg md:rounded-xl font-semibold transition-all duration-300 hover:scale-105 shadow-lg text-sm md:text-base ${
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
