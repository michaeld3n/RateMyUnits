'use client';

import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function RegionsPage() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages } = useBackground();

  const australiaImages = [
    'https://images.unsplash.com/photo-1595434971780-79d5c20c5090?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2064',
    'https://plus.unsplash.com/premium_photo-1733292027787-6463fb0f9925?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1548',
    'https://plus.unsplash.com/premium_photo-1733317231152-4018bb2ad04a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://images.unsplash.com/photo-1546268060-2592ff93ee24?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://plus.unsplash.com/premium_photo-1697730221799-f2aa87ab2c5d?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1548',
    'https://images.unsplash.com/photo-1624138784614-87fd1b6528f8?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2066',
    'https://images.unsplash.com/photo-1612953293239-4befdc359b72?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://plus.unsplash.com/premium_photo-1697730252622-0e1cec87d8c4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740'
  ];

  const newZealandImages = [
    'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1742',
    'https://images.unsplash.com/photo-1547314283-befb6cc5cf29?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2064',
    'https://images.unsplash.com/photo-1595125990323-885cec5217ff?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://plus.unsplash.com/premium_photo-1661963939186-973fd7a5c452?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://images.unsplash.com/photo-1574791326400-feb1a7a4527b?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1742',
    'https://images.unsplash.com/photo-1616894671635-e591fec8ef1e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740',
    'https://images.unsplash.com/photo-1613186656588-15bde9f1c493?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2064'
  ];

  // Start with 0 to avoid hydration mismatch, then randomize on mount
  const [currentAustraliaIndex, setCurrentAustraliaIndex] = useState(0);
  const [currentNZIndex, setCurrentNZIndex] = useState(0);

  // Set random initial values on client mount
  useEffect(() => {
    setCurrentAustraliaIndex(Math.floor(Math.random() * australiaImages.length));
    setCurrentNZIndex(Math.floor(Math.random() * newZealandImages.length));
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
      setCurrentAustraliaIndex((prev) => getRandomDifferentIndex(prev, australiaImages.length));
      setCurrentNZIndex((prev) => getRandomDifferentIndex(prev, newZealandImages.length));
    }, 6700);
    return () => clearInterval(interval);
  }, [australiaImages.length, newZealandImages.length]);

  const regions = [
    {
      name: 'Australia',
      flag: '🇦🇺',
      slug: 'australia',
      universities: '2 / 43',
      totalStudents: '1.5M+',
      internationalStudents: '440K+',
      worldRanking: '7 in Top 100',
      topUniversities: 'USYD, UNSW, UoM',
      description: 'Australia is the 3rd most popular study destination globally, known for cutting-edge research, innovative teaching methods, and exceptional student support services.',
      highlights: [
        '7 universities in global top 100',
        'Post-study work rights up to 4 years',
        'Research excellence & industry links',
        'Diverse, multicultural campuses'
      ],
      backgroundImages: australiaImages
    },
    {
      name: 'New Zealand',
      flag: '🇳🇿',
      slug: 'new-zealand',
      universities: '1 / 8',
      totalStudents: '200K+',
      internationalStudents: '50K+',
      worldRanking: 'All in Top 3%',
      topUniversities: 'UoA, Otago, VUW',
      description: 'New Zealand\'s eight universities are all ranked in the top 3% globally, offering world-class education in a stunning natural environment.',
      highlights: [
        'All 8 universities globally ranked',
        'Safe & welcoming environment',
        'Strong research & innovation',
        'Beautiful natural campuses'
      ],
      backgroundImages: newZealandImages
    }
  ];

  return (
    <>
      <Header />
      <main className="min-h-screen pt-28 relative overflow-hidden">
        {/* Hero Background Images - spans entire page */}
        {backgroundImages.map((img, index) => (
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
        <div 
          className={theme === 'dark' ? 'bg-black/30' : 'bg-white/30'}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: -10,
          }}
        />

        <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
          {/* Header Section */}
          <div className="mb-8 md:mb-12 text-center">
            <h1 className={`text-3xl md:text-5xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              🌏 Regions
            </h1>
            <p className={`text-sm md:text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Explore universities by region
            </p>
          </div>

          {/* Regions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {regions.map((region, index) => (
              <Link
                key={region.slug}
                href={`/region/${region.slug}`}
                className={`group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 ${
                  theme === 'dark' ? 'bg-slate-900' : 'bg-white'
                }`}
              >
                {/* Background Image */}
                <div className="relative h-64 md:h-80 overflow-hidden">
                  {/* Two layers for crossfade effect */}
                  {australiaImages.map((img, index) => (
                    <div 
                      key={`${region.slug}-${index}`}
                      className="absolute inset-0 transition-opacity duration-500 ease-in-out"
                      style={{
                        backgroundImage: `url(${region.slug === 'australia' ? australiaImages[index] : newZealandImages[index]})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        opacity: (region.slug === 'australia' ? currentAustraliaIndex : currentNZIndex) === index ? 1 : 0,
                        pointerEvents: (region.slug === 'australia' ? currentAustraliaIndex : currentNZIndex) === index ? 'auto' : 'none',
                      }}
                    />
                  ))}
                  {/* Overlay */}
                  <div className={`absolute inset-0 ${
                    theme === 'dark' 
                      ? 'bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent' 
                      : 'bg-gradient-to-t from-white via-white/60 to-transparent'
                  }`} />
                  
                  {/* Content on Image */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-4xl md:text-5xl">{region.flag}</span>
                      <h2 className={`text-2xl md:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {region.name}
                      </h2>
                    </div>
                  </div>
                </div>

                {/* Stats Section */}
                <div className="p-6 md:p-8">
                  <p className={`mb-6 text-sm md:text-base leading-relaxed line-clamp-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                    {region.description}
                  </p>
                  
                  {/* Statistics Grid */}
                  <div className="grid grid-cols-2 gap-3 md:gap-4 mb-6">
                    <div className={`p-3 md:p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'}`}>
                      <div className={`text-lg md:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {region.universities}
                      </div>
                      <div className={`text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Supported / Total
                      </div>
                    </div>
                    <div className={`p-3 md:p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'}`}>
                      <div className={`text-lg md:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {region.totalStudents}
                      </div>
                      <div className={`text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        Total Students
                      </div>
                    </div>
                    <div className={`p-3 md:p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'}`}>
                      <div className={`text-lg md:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {region.internationalStudents}
                      </div>
                      <div className={`text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        International
                      </div>
                    </div>
                    <div className={`p-3 md:p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'}`}>
                      <div className={`text-lg md:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        {region.worldRanking}
                      </div>
                      <div className={`text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        World Ranking
                      </div>
                    </div>
                  </div>

                  {/* Explore Button */}
                  <div className={`p-3 md:p-4 rounded-lg text-center ${theme === 'dark' ? 'bg-blue-900/30 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                    <div className={`inline-flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition-all text-sm md:text-base`}>
                      <span>Explore {region.name}</span>
                      <span className="text-xl">✈️</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Info Section */}
          <div className={`mt-8 md:mt-12 mb-12 md:mb-16 p-6 md:p-8 rounded-xl text-center ${
            theme === 'dark' 
              ? 'bg-slate-900 border-2 border-slate-800' 
              : 'bg-gray-50 border-2 border-gray-200'
          }`}>
            <h3 className={`text-xl md:text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Want to Help Us Expand?
            </h3>
            <p className={`mb-4 md:mb-6 text-sm md:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              We&apos;re constantly expanding to new regions, countries, and universities. If you&apos;d like to help bring RateMyUnits to your area, university, or region, we&apos;d love to hear from you!
            </p>
            <Link
              href="/contact"
              className="inline-block px-6 md:px-8 py-3 md:py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors text-sm md:text-base"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
