'use client';

import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import Galaxy from '@/components/Galaxy';
import dynamic from 'next/dynamic';

// Dynamically import InteractiveWorldMap to avoid SSR issues with Leaflet
const InteractiveWorldMap = dynamic(() => import('@/components/InteractiveWorldMap'), { 
  ssr: false
});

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
export default function RegionsPage() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages } = useBackground();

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
      setCurrentAustraliaIndex((prev) => {
        // Safety check in case array length changed
        const safePrev = prev >= australiaImages.length ? 0 : prev;
        return getRandomDifferentIndex(safePrev, australiaImages.length);
      });
      setCurrentNZIndex((prev) => {
        // Safety check in case array length changed
        const safePrev = prev >= newZealandImages.length ? 0 : prev;
        return getRandomDifferentIndex(safePrev, newZealandImages.length);
      });
    }, 6700);
    return () => clearInterval(interval);
  }, []);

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
    <div className={`min-h-screen relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
      <Header />
      {/* Background layer behind Galaxy to prevent white flash */}
      <div className={`fixed inset-0 ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`} style={{ zIndex: -1 }} />
      <Galaxy />
      <main className={`pt-20 md:pt-28 relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        {/* Galaxy Background - Only visible in dark mode */}
        {theme === 'dark' && (
          <div className="fixed inset-0" style={{ zIndex: 0 }}>
            <Galaxy
              transparent={true}
              hueShift={140}
              density={1}
              speed={1.0}
              mouseInteraction={true}
              mouseRepulsion={true}
              glowIntensity={0.3}
              twinkleIntensity={0.3}
              rotationSpeed={0.1}
            />
          </div>
        )}
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pb-12 md:pb-20 relative z-10">
          <div className="text-center mb-6 md:mb-10">
            <h1 className={`text-2xl md:text-4xl lg:text-6xl font-bold mb-3 md:mb-6 tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Explore by Region
            </h1>
            <p className={`text-sm md:text-base lg:text-lg xl:text-xl max-w-3xl mx-auto leading-relaxed px-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Discover top-rated institutions across Australia and New Zealand. Compare universities, read student reviews, and find the perfect campus environment for your studies.
            </p>
          </div>

          {/* Regions Cards */}
          <div className="grid grid-cols-2 md:grid-cols-2 gap-3 md:gap-4 lg:gap-6 xl:gap-8 mb-8 md:mb-12 pointer-events-auto max-w-5xl mx-auto">
            {/* Australia Card */}
            <Link href="/region/australia" className={`rounded-lg md:rounded-xl lg:rounded-2xl overflow-hidden shadow-xl transition-all hover:scale-[1.02] ${
              theme === 'dark' 
                ? 'bg-gradient-to-br from-blue-900/40 to-slate-900/40 border border-blue-500/20 backdrop-blur-md' 
                : 'bg-white/80 backdrop-blur-md border border-blue-100'
            }`}>
              {/* Cycling Background Image Header */}
              <div className="relative h-24 md:h-32 lg:h-40 xl:h-48 overflow-hidden">
                {australiaImages.map((img, index) => (
                  <div 
                    key={`aus-${index}`}
                    className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
                    style={{
                      backgroundImage: `url(${img})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      opacity: currentAustraliaIndex === index ? 1 : 0,
                    }}
                  />
                ))}
                {/* Overlay */}
                <div className={`absolute inset-0 ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent' 
                    : 'bg-gradient-to-t from-white via-white/40 to-transparent'
                }`} />
                
                <div className="absolute bottom-0 left-0 right-0 p-2 md:p-3 lg:p-4 xl:p-6">
                  <div className="flex items-center gap-1.5 md:gap-2 lg:gap-3 xl:gap-4">
                    <span className="text-lg md:text-2xl lg:text-4xl xl:text-5xl drop-shadow-md">🇦🇺</span>
                    <h3 className={`text-sm md:text-lg lg:text-xl xl:text-2xl font-bold drop-shadow-md ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Australia</h3>
                  </div>
                </div>
              </div>

              <div className="p-2 md:p-4 lg:p-6 xl:p-8 pt-1.5 md:pt-2 lg:pt-3 xl:pt-4">
                <p className={`mb-2 md:mb-4 lg:mb-6 xl:mb-8 leading-relaxed text-[10px] md:text-xs lg:text-sm xl:text-base line-clamp-2 md:line-clamp-none ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Australia is the 3rd most popular study destination globally, known for cutting-edge research, innovative teaching methods, and exceptional student support services.
                </p>

                {/* Stats Grid - Hidden on mobile */}
                <div className="hidden md:grid grid-cols-2 gap-3 md:gap-4 lg:gap-6 mb-4 md:mb-6 lg:mb-8">
                  <div>
                    <div className={`text-base md:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>2 / 43</div>
                    <div className={`text-[10px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Supported / Total</div>
                  </div>
                  <div>
                    <div className={`text-base md:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>1.5M+</div>
                    <div className={`text-[10px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Total Students</div>
                  </div>
                  <div>
                    <div className={`text-base md:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>440K+</div>
                    <div className={`text-[10px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>International</div>
                  </div>
                  <div>
                    <div className={`text-base md:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>7 in Top 100</div>
                    <div className={`text-[10px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>World Ranking</div>
                  </div>
                </div>

                <button className={`w-full py-1.5 md:py-2 lg:py-2.5 xl:py-3 rounded-md md:rounded-lg lg:rounded-xl text-[10px] md:text-sm lg:text-base font-semibold transition-colors flex items-center justify-center gap-1 md:gap-2 cursor-pointer ${
                  theme === 'dark' 
                    ? 'bg-blue-600 hover:bg-blue-500 text-white' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}>
                  <span className="hidden md:inline">Explore Australia ✈️</span>
                  <span className="md:hidden">Explore ✈️</span>
                </button>
              </div>
            </Link>

            {/* New Zealand Card */}
            <Link href="/region/new-zealand" className={`rounded-lg md:rounded-xl lg:rounded-2xl overflow-hidden shadow-xl transition-all hover:scale-[1.02] ${
              theme === 'dark' 
                ? 'bg-gradient-to-br from-emerald-900/40 to-slate-900/40 border border-emerald-500/20 backdrop-blur-md' 
                : 'bg-white/80 backdrop-blur-md border border-emerald-100'
            }`}>
              {/* Cycling Background Image Header */}
              <div className="relative h-24 md:h-32 lg:h-40 xl:h-48 overflow-hidden">
                {newZealandImages.map((img, index) => (
                  <div 
                    key={`nz-${index}`}
                    className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
                    style={{
                      backgroundImage: `url(${img})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      opacity: currentNZIndex === index ? 1 : 0,
                    }}
                  />
                ))}
                {/* Overlay */}
                <div className={`absolute inset-0 ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent' 
                    : 'bg-gradient-to-t from-white via-white/40 to-transparent'
                }`} />
                
                <div className="absolute bottom-0 left-0 right-0 p-2 md:p-3 lg:p-4 xl:p-6">
                  <div className="flex items-center gap-1.5 md:gap-2 lg:gap-3 xl:gap-4">
                    <span className="text-lg md:text-2xl lg:text-4xl xl:text-5xl drop-shadow-md">🇳🇿</span>
                    <h3 className={`text-sm md:text-lg lg:text-xl xl:text-2xl font-bold drop-shadow-md ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>New Zealand</h3>
                  </div>
                </div>
              </div>

              <div className="p-2 md:p-4 lg:p-6 xl:p-8 pt-1.5 md:pt-2 lg:pt-3 xl:pt-4">
                <p className={`mb-2 md:mb-4 lg:mb-6 xl:mb-8 leading-relaxed text-[10px] md:text-xs lg:text-sm xl:text-base line-clamp-2 md:line-clamp-none ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  New Zealand's eight universities are all ranked in the top 3% globally, offering world-class education in a stunning natural environment.
                </p>

                {/* Stats Grid - Hidden on mobile */}
                <div className="hidden md:grid grid-cols-2 gap-3 md:gap-4 lg:gap-6 mb-4 md:mb-6 lg:mb-8">
                  <div>
                    <div className={`text-base md:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'}`}>1 / 8</div>
                    <div className={`text-[10px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Supported / Total</div>
                  </div>
                  <div>
                    <div className={`text-base md:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'}`}>200K+</div>
                    <div className={`text-[10px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Total Students</div>
                  </div>
                  <div>
                    <div className={`text-base md:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'}`}>50K+</div>
                    <div className={`text-[10px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>International</div>
                  </div>
                  <div>
                    <div className={`text-base md:text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'}`}>All in Top 3%</div>
                    <div className={`text-[10px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>World Ranking</div>
                  </div>
                </div>

                <button className={`w-full py-1.5 md:py-2 lg:py-2.5 xl:py-3 rounded-md md:rounded-lg lg:rounded-xl text-[10px] md:text-sm lg:text-base font-semibold transition-colors flex items-center justify-center gap-1 md:gap-2 cursor-pointer ${
                  theme === 'dark' 
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}>
                  <span className="hidden md:inline">Explore New Zealand ✈️</span>
                  <span className="md:hidden">Explore ✈️</span>
                </button>
              </div>
            </Link>
          </div>

          {/* Coming Soon Card - Full Width */}
          <div className="mb-6 md:mb-12 pointer-events-auto max-w-5xl mx-auto">
            <Link href="/contact" className={`block rounded-lg md:rounded-xl overflow-hidden shadow-xl transition-all hover:scale-[1.01] ${
              theme === 'dark' 
                ? 'bg-gradient-to-br from-purple-900/40 to-slate-900/40 border border-purple-500/20 backdrop-blur-md' 
                : 'bg-white/80 backdrop-blur-md border border-purple-100'
            }`}>
              <div className="flex flex-col md:flex-row">
                {/* Static Background Image Header - Left Side on Desktop */}
                <div className="relative h-20 md:h-auto md:w-1/3 overflow-hidden">
                  <div 
                    className="absolute inset-0"
                    style={{
                      backgroundImage: 'url(https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.1.0&auto=format&fit=crop&q=80&w=1740)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                  {/* Overlay */}
                  <div className={`absolute inset-0 ${
                    theme === 'dark' 
                      ? 'bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent md:bg-gradient-to-r' 
                      : 'bg-gradient-to-t from-white via-white/40 to-transparent md:bg-gradient-to-r'
                  }`} />
                  
                  <div className="absolute bottom-0 left-0 right-0 p-1.5 md:p-4 md:top-0 md:flex md:items-center md:justify-center">
                    <div className="flex items-center gap-1.5 md:gap-3 md:flex-col md:text-center">
                      <span className="text-base md:text-3xl lg:text-4xl drop-shadow-md">🌏</span>
                      <h3 className={`text-[10px] md:text-lg lg:text-xl font-bold drop-shadow-md ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Coming to YOU!</h3>
                    </div>
                  </div>
                </div>

                <div className="p-2 md:p-4 lg:p-6 pt-1.5 md:pt-3 md:w-2/3 flex flex-col justify-center">
                  <p className={`mb-2 md:mb-4 lg:mb-6 leading-relaxed text-[10px] md:text-sm line-clamp-2 md:line-clamp-none ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                    We are rapidly expanding our database to include universities from all over the globe. Don't see your region? Let us know where we should go next!
                  </p>

                  {/* Stats Grid - Hidden on mobile */}
                  <div className="hidden md:grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 mb-2 md:mb-4">
                    <div>
                      <div className={`text-sm md:text-lg font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>Global</div>
                      <div className={`text-[9px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Target Reach</div>
                    </div>
                    <div>
                      <div className={`text-sm md:text-lg font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>Unlimited</div>
                      <div className={`text-[9px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Potential</div>
                    </div>
                    <div>
                      <div className={`text-sm md:text-lg font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>You</div>
                      <div className={`text-[9px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Next Location</div>
                    </div>
                    <div>
                      <div className={`text-sm md:text-lg font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>Soon</div>
                      <div className={`text-[9px] md:text-xs uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Launch Date</div>
                    </div>
                  </div>

                  <button className={`w-full py-1.5 md:py-2 rounded-md md:rounded-lg text-[10px] md:text-sm font-semibold transition-colors flex items-center justify-center gap-1 md:gap-2 cursor-pointer ${
                    theme === 'dark' 
                      ? 'bg-purple-600 hover:bg-purple-500 text-white' 
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}>
                    <span className="hidden md:inline">Request Your Region 🚀</span>
                    <span className="md:hidden">Request 🚀</span>
                  </button>
                </div>
              </div>
            </Link>
          </div>

          {/* Our Coverage Section with Map */}
          <div className="mb-12 md:mb-20 pointer-events-auto max-w-5xl mx-auto">
            <div className={`rounded-xl md:rounded-2xl lg:rounded-3xl p-4 md:p-8 lg:p-12 ${
              theme === 'dark' 
                ? 'bg-slate-900/50 border border-slate-800 backdrop-blur-sm' 
                : 'bg-white border border-gray-200 shadow-lg'
            }`}>
              <div className="text-center mb-6 md:mb-10">
                <h2 className={`text-xl md:text-2xl lg:text-3xl font-bold mb-2 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Our Coverage
                </h2>
                <p className={`text-xs md:text-sm lg:text-base xl:text-lg max-w-2xl mx-auto px-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  We currently operate in Australia and New Zealand, with active communities in major universities. Click on any city marker to view universities and navigate directly.
                </p>
              </div>

              {/* Interactive Leaflet Map */}
              <InteractiveWorldMap theme={theme} />
            </div>
          </div>
        </div>
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
