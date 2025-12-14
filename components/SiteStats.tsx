'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import Galaxy from '@/components/Galaxy';

// HelpUsGrow Component - Encourages community participation

export default function SiteStats() {
  const { theme } = useTheme();

  return (
    <div className="relative py-4 md:py-8 lg:py-16 px-4 md:px-6 bg-black overflow-hidden">
      {/* Galaxy Interactive Background */}
      <div className="absolute inset-0" style={{ zIndex: 0, pointerEvents: 'auto' }}>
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

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className={`text-center mb-2 md:mb-6 lg:mb-12 rounded-lg md:rounded-2xl lg:rounded-3xl p-2 md:p-6 lg:p-8 ${
          theme === 'dark' 
            ? '' 
            : 'bg-white/95 backdrop-blur-md shadow-2xl'
        }`}>
          <h2 className={`text-base md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-1 md:mb-2 lg:mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Want to Help Us <span className="text-blue-600">Grow?</span>
          </h2>
          <p className={`text-[9px] md:text-base lg:text-lg xl:text-xl px-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            RateMyUnits is community-driven. Your contributions help fellow students.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-2 md:grid-cols-2 gap-2 md:gap-4 lg:gap-6 mb-2 md:mb-6 lg:mb-8">
          {/* Submit a Review */}
          <div className={`rounded-lg md:rounded-xl lg:rounded-2xl p-2 md:p-6 lg:p-8 border-2 transition-all hover:shadow-lg flex flex-col ${
            theme === 'dark'
              ? 'bg-slate-900 border-slate-800 hover:border-blue-600'
              : 'bg-white border-blue-200 hover:border-blue-400'
          }`}>
            <div className="text-base md:text-3xl lg:text-4xl mb-1 md:mb-2 lg:mb-4 text-center">✍️</div>
            <h3 className={`text-[10px] md:text-xl lg:text-2xl font-bold mb-1 md:mb-2 lg:mb-3 text-center ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Submit a Review
            </h3>
            <p className={`mb-1.5 md:mb-4 lg:mb-6 text-[8px] md:text-sm lg:text-base leading-tight md:leading-normal text-center ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Share your experience. Help future students plan their journey.
            </p>
            <div className="flex justify-center">
              <Link
                href="/universities"
                className="inline-block px-2 md:px-5 lg:px-6 py-1 md:py-2.5 lg:py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer text-[9px] md:text-sm lg:text-base"
              >
                Leave a Review
              </Link>
            </div>
          </div>

          {/* Suggest a Unit */}
          <div className={`rounded-lg md:rounded-xl lg:rounded-2xl p-2 md:p-6 lg:p-8 border-2 transition-all hover:shadow-lg flex flex-col ${
            theme === 'dark'
              ? 'bg-slate-900 border-slate-800 hover:border-purple-600'
              : 'bg-white border-purple-200 hover:border-purple-400'
          }`}>
            <div className="text-base md:text-3xl lg:text-4xl mb-1 md:mb-2 lg:mb-4 text-center">📚</div>
            <h3 className={`text-[10px] md:text-xl lg:text-2xl font-bold mb-1 md:mb-2 lg:mb-3 text-center ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Suggest a Unit
            </h3>
            <p className={`mb-1.5 md:mb-4 lg:mb-6 text-[8px] md:text-sm lg:text-base leading-tight md:leading-normal text-center ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Can&apos;t find your unit? Let us know!
            </p>
            <div className="flex justify-center">
              <Link
                href="/contact"
                className="inline-block px-2 md:px-5 lg:px-6 py-1 md:py-2.5 lg:py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors cursor-pointer text-[9px] md:text-sm lg:text-base"
              >
                Suggest a Unit
              </Link>
            </div>
          </div>
        </div>

        {/* Additional Ways to Help */}
        <div className={`rounded-lg md:rounded-xl lg:rounded-2xl p-3 md:p-6 lg:p-8 border-2 text-center ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-blue-800'
              : 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300'
          }`}>
            <h3 className={`text-xs md:text-base lg:text-xl font-bold mb-1 md:mb-2 lg:mb-3 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Other Ways to Contribute
            </h3>
            <p className={`mb-2 md:mb-3 lg:mb-4 text-xs md:text-sm lg:text-base ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Found a bug? Feature idea? We&apos;d love to hear from you!
            </p>
            <Link
              href="/contact"
              className={`inline-block px-3 md:px-5 lg:px-6 py-1.5 md:py-2.5 lg:py-3 font-semibold rounded-lg transition-colors cursor-pointer text-xs md:text-sm lg:text-base ${
                theme === 'dark'
                  ? 'bg-slate-800 hover:bg-slate-700 text-white border-2 border-slate-700'
                  : 'bg-white hover:bg-gray-50 text-gray-900 border-2 border-gray-300'
              }`}
            >
              Contact Us
            </Link>
          </div>

        {/* University Representative Section */}
        <div className={`mt-3 md:mt-6 lg:mt-8 rounded-lg md:rounded-xl lg:rounded-2xl p-3 md:p-6 lg:p-8 border-2 ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-green-900/30 to-teal-900/30 border-green-800'
            : 'bg-gradient-to-r from-green-50 to-teal-50 border-green-300'
        }`}>
          <div className="text-center mb-2 md:mb-4 lg:mb-6">
            <div className="text-xl md:text-3xl lg:text-4xl mb-1 md:mb-2 lg:mb-3">🎓✨</div>
            <h3 className={`text-sm md:text-xl lg:text-2xl font-bold mb-1 md:mb-2 lg:mb-3 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Want to Add Your University?
            </h3>
            <p className={`text-xs md:text-base lg:text-lg mb-2 md:mb-4 lg:mb-6 px-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Become your university&apos;s RateMyUnits rep!
            </p>
          </div>

          {/* What's in it for you */}
          <div className={`rounded-lg md:rounded-xl p-2 md:p-4 lg:p-6 mb-2 md:mb-4 lg:mb-6 ${
            theme === 'dark'
              ? 'bg-slate-900/50 border border-slate-700'
              : 'bg-white/70 border border-green-200'
          }`}>
            <h4 className={`text-xs md:text-base lg:text-lg font-bold mb-2 md:mb-3 lg:mb-4 text-center ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              What&apos;s In It For You?
            </h4>
            <div className="grid grid-cols-3 md:grid-cols-3 gap-2 md:gap-3 lg:gap-4 text-center">
              <div>
                <div className="text-base md:text-xl lg:text-2xl mb-0.5 md:mb-1 lg:mb-2">📝</div>
                <p className={`text-[10px] md:text-xs lg:text-sm font-semibold ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Resume builder
                </p>
              </div>
              <div>
                <div className="text-base md:text-xl lg:text-2xl mb-0.5 md:mb-1 lg:mb-2">🌟</div>
                <p className={`text-[10px] md:text-xs lg:text-sm font-semibold ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Marketing experience
                </p>
              </div>
              <div>
                <div className="text-base md:text-xl lg:text-2xl mb-0.5 md:mb-1 lg:mb-2">🤝</div>
                <p className={`text-[10px] md:text-xs lg:text-sm font-semibold ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Help fellow students
                </p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/contact"
              className="inline-block px-4 md:px-6 lg:px-8 py-2 md:py-3 lg:py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors cursor-pointer text-xs md:text-base lg:text-lg"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}