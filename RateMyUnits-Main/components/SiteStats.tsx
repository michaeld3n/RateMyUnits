'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import Galaxy from '@/components/Galaxy';

// HelpUsGrow Component - Encourages community participation

export default function SiteStats() {
  const { theme } = useTheme();

  return (
    <div className="relative py-6 md:py-16 px-4 md:px-6 bg-black overflow-hidden">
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
        <div className={`text-center mb-4 md:mb-12 rounded-2xl md:rounded-3xl p-4 md:p-8 ${
          theme === 'dark' 
            ? '' 
            : 'bg-white/95 backdrop-blur-md shadow-2xl'
        }`}>
          <h2 className={`text-xl md:text-4xl lg:text-5xl font-bold mb-2 md:mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Want to Help Us <span className="text-blue-600">Grow?</span>
          </h2>
          <p className={`text-sm md:text-lg lg:text-xl px-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            RateMyUnits is community-driven. Your contributions help fellow students.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6 mb-4 md:mb-8">
          {/* Submit a Review */}
          <div className={`rounded-lg md:rounded-2xl p-3 md:p-8 border-2 transition-all hover:shadow-lg ${
            theme === 'dark'
              ? 'bg-slate-900 border-slate-800 hover:border-blue-600'
              : 'bg-white border-blue-200 hover:border-blue-400'
          }`}>
            <div className="text-2xl md:text-4xl mb-2 md:mb-4">✍️</div>
            <h3 className={`text-base md:text-2xl font-bold mb-1 md:mb-3 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Submit a Review
            </h3>
            <p className={`mb-2 md:mb-6 text-xs md:text-base ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Share your experience. Help future students plan their journey.
            </p>
            <Link
              href="/universities"
              className="inline-block px-3 md:px-6 py-1.5 md:py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer text-xs md:text-base"
            >
              Leave a Review
            </Link>
          </div>

          {/* Suggest a Unit */}
          <div className={`rounded-lg md:rounded-2xl p-3 md:p-8 border-2 transition-all hover:shadow-lg ${
            theme === 'dark'
              ? 'bg-slate-900 border-slate-800 hover:border-purple-600'
              : 'bg-white border-purple-200 hover:border-purple-400'
          }`}>
            <div className="text-2xl md:text-4xl mb-2 md:mb-4">📚</div>
            <h3 className={`text-base md:text-2xl font-bold mb-1 md:mb-3 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Suggest a Unit
            </h3>
            <p className={`mb-2 md:mb-6 text-xs md:text-base ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Can&apos;t find your unit? Let us know!
            </p>
            <Link
              href="/contact"
              className="inline-block px-3 md:px-6 py-1.5 md:py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors cursor-pointer text-xs md:text-base"
            >
              Suggest a Unit
            </Link>
          </div>
        </div>

        {/* Additional Ways to Help */}
        <div className={`rounded-lg md:rounded-2xl p-3 md:p-8 border-2 text-center ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-blue-800'
              : 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300'
          }`}>
            <h3 className={`text-sm md:text-xl font-bold mb-1 md:mb-3 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Other Ways to Contribute
            </h3>
            <p className={`mb-2 md:mb-4 text-xs md:text-base ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Found a bug? Feature idea? We&apos;d love to hear from you!
            </p>
            <Link
              href="/contact"
              className={`inline-block px-3 md:px-6 py-1.5 md:py-3 font-semibold rounded-lg transition-colors cursor-pointer text-xs md:text-base ${
                theme === 'dark'
                  ? 'bg-slate-800 hover:bg-slate-700 text-white border-2 border-slate-700'
                  : 'bg-white hover:bg-gray-50 text-gray-900 border-2 border-gray-300'
              }`}
            >
              Contact Us
            </Link>
          </div>

        {/* University Representative Section */}
        <div className={`mt-4 md:mt-8 rounded-lg md:rounded-2xl p-3 md:p-8 border-2 ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-green-900/30 to-teal-900/30 border-green-800'
            : 'bg-gradient-to-r from-green-50 to-teal-50 border-green-300'
        }`}>
          <div className="text-center mb-3 md:mb-6">
            <div className="text-2xl md:text-4xl mb-1 md:mb-3">🎓✨</div>
            <h3 className={`text-base md:text-2xl font-bold mb-1 md:mb-3 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Want to Add Your University?
            </h3>
            <p className={`text-xs md:text-lg mb-2 md:mb-6 px-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Become your university&apos;s RateMyUnits rep!
            </p>
          </div>

          {/* What's in it for you */}
          <div className={`rounded-lg md:rounded-xl p-2 md:p-6 mb-2 md:mb-6 ${
            theme === 'dark'
              ? 'bg-slate-900/50 border border-slate-700'
              : 'bg-white/70 border border-green-200'
          }`}>
            <h4 className={`text-xs md:text-lg font-bold mb-2 md:mb-4 text-center ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              What&apos;s In It For You?
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 text-center">
              <div>
                <div className="text-lg md:text-2xl mb-0.5 md:mb-2">📝</div>
                <p className={`text-xs md:text-sm font-semibold ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Resume builder
                </p>
              </div>
              <div>
                <div className="text-lg md:text-2xl mb-0.5 md:mb-2">🌟</div>
                <p className={`text-xs md:text-sm font-semibold ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Marketing experience
                </p>
              </div>
              <div>
                <div className="text-lg md:text-2xl mb-0.5 md:mb-2">🤝</div>
                <p className={`text-xs md:text-sm font-semibold ${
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
              className="inline-block px-4 md:px-8 py-2 md:py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors cursor-pointer text-xs md:text-lg"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}