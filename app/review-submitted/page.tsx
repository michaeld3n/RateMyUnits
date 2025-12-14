'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useState } from 'react';

export default function ReviewSubmittedPage() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
      <Header />
      <main className="pt-20 md:pt-28 pb-6 md:pb-12">
        <div className="max-w-3xl mx-auto px-2 md:px-6">
          {/* Main Card */}
          <div className={`rounded-lg md:rounded-2xl ${
            theme === 'dark' ? 'bg-slate-900' : 'bg-white'
          } shadow-xl transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            
            {/* Content */}
            <div className="p-4 md:p-10">
              {/* Success Icon */}
              <div className="flex justify-center mb-3 md:mb-6">
                <div className={`w-12 h-12 md:w-20 md:h-20 rounded-full flex items-center justify-center ${
                  theme === 'dark' ? 'bg-green-500' : 'bg-green-500'
                } shadow-lg`}>
                  <svg
                    className="w-6 h-6 md:w-10 md:h-10 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              </div>

              {/* Heading */}
              <h1 className={`text-3xl md:text-4xl font-bold text-center mb-3 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Thank You!
              </h1>

              <p className={`text-lg font-semibold text-center mb-6 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Your Review Has Been Submitted 🎉
              </p>

              {/* Info Cards - Compact */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {/* Card 1 */}
                <div className={`p-4 rounded-xl text-center ${
                  theme === 'dark' 
                    ? 'bg-blue-500/10 border border-blue-500/20' 
                    : 'bg-blue-50 border border-blue-100'
                }`}>
                  <div className="text-2xl mb-1">📝</div>
                  <h3 className={`text-sm font-bold ${
                    theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                  }`}>
                    Under Review
                  </h3>
                </div>

                {/* Card 2 */}
                <div className={`p-4 rounded-xl text-center ${
                  theme === 'dark' 
                    ? 'bg-purple-500/10 border border-purple-500/20' 
                    : 'bg-purple-50 border border-purple-100'
                }`}>
                  <div className="text-2xl mb-1">⏰</div>
                  <h3 className={`text-sm font-bold ${
                    theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                  }`}>
                    0-24 Hours
                  </h3>
                </div>

                {/* Card 3 */}
                <div className={`p-4 rounded-xl text-center ${
                  theme === 'dark' 
                    ? 'bg-green-500/10 border border-green-500/20' 
                    : 'bg-green-50 border border-green-100'
                }`}>
                  <div className="text-2xl mb-1">✨</div>
                  <h3 className={`text-sm font-bold ${
                    theme === 'dark' ? 'text-green-400' : 'text-green-600'
                  }`}>
                    Published Soon
                  </h3>
                </div>
              </div>

              {/* Message Section - Compact */}
              <div className={`p-5 rounded-xl mb-6 ${
                theme === 'dark' 
                  ? 'bg-slate-800/50 border border-slate-700' 
                  : 'bg-gray-50 border border-gray-200'
              }`}>
                <div className={`space-y-3 text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  <p>
                    <strong>Thank you for contributing!</strong> Your insights will help future students make informed decisions and better prepare for their units.
                  </p>
                  
                  <div className={`flex items-start gap-2 p-3 rounded-lg ${
                    theme === 'dark' ? 'bg-blue-500/10' : 'bg-blue-50'
                  }`}>
                    <span className="text-xl">📧</span>
                    <div>
                      <p className={`font-semibold text-xs ${
                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                        Check Your Email
                      </p>
                      <p className="text-xs mt-0.5">
                        If you requested a copy, check your inbox (and spam folder) for your review details and raffle code!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/universities"
                  className={`group px-6 py-3 rounded-xl font-semibold text-center transition-all cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  } shadow-md hover:shadow-lg`}
                >
                  <span className="flex items-center justify-center gap-2">
                    Browse Universities
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                </Link>
                <Link
                  href="/"
                  className={`group px-6 py-3 rounded-xl font-semibold text-center transition-all cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-slate-800 text-gray-200 hover:bg-slate-700 border border-slate-700'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                  } shadow-md hover:shadow-lg`}
                >
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Home
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
