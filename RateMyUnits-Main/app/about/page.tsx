'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Galaxy from '@/components/Galaxy';

export default function AboutPage() {
  const { theme } = useTheme();

  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      {/* Galaxy Interactive Background */}
      <div className="fixed inset-0" style={{ zIndex: 0, pointerEvents: 'auto' }}>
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
      
      <div className="relative z-10 pointer-events-none">
        <div className="pointer-events-auto">
          <Header />
        </div>
      </div>
      <main className="pt-28 pb-16 relative z-10 pointer-events-none">
        <div className="max-w-7xl mx-auto px-8 lg:px-16">
        
          {/* Title */}
          <div className={`text-center mb-12 pointer-events-auto rounded-2xl p-8 ${
            theme === 'dark' ? '' : 'bg-white/95 backdrop-blur-md shadow-2xl'
          }`}>
            <h1 className={`text-4xl md:text-5xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              About RateMy<span className="text-blue-600">Units</span>
            </h1>
            <p className={`text-lg md:text-xl leading-relaxed max-w-4xl mx-auto ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Developed by an engineering student at the University of Sydney, RateMyUnits aims to allow students to have a better and clearer understanding of what they are getting themselves into; with honest reviews and feedback by past students.
            </p>
          </div>

          {/* Coverage Blob */}
          <div className="rounded-2xl p-10 shadow-xl bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 pointer-events-none">
            <div className="text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <span className="text-4xl">🌏</span>
                <h3 className="text-2xl font-bold text-white">Our Coverage</h3>
              </div>
              <p className="text-lg text-purple-100 mb-8 leading-relaxed max-w-3xl mx-auto">
                We currently cover 3 universities across Australia and New Zealand, with plans to expand across 40+ institutions across both countries, and hundreds more overseas. Join us in building the most comprehensive student review platform in the region, and beyond.
              </p>
              
              <div className="flex justify-center gap-12 text-white">
                <div className="text-center">
                  <div className="text-5xl mb-2">🇦🇺</div>
                  <div className="text-lg font-semibold">Australia</div>
                </div>
                <div className="text-center">
                  <div className="text-5xl mb-2">🇳🇿</div>
                  <div className="text-lg font-semibold">New Zealand</div>
                </div>
              </div>
            </div>
          </div>
        
        </div>
      </main>
      <div className="relative z-10 pointer-events-none">
        <div className="pointer-events-auto">
          <Footer />
        </div>
      </div>
    </div>
  );
}
