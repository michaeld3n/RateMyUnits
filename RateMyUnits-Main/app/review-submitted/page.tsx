'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';

export default function ReviewSubmittedPage() {
  const { theme } = useTheme();

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
      <Header />
      <main className="pt-32 pb-16">
        <div className="max-w-3xl mx-auto px-6">
          <div className={`p-8 md:p-12 rounded-2xl ${
            theme === 'dark' ? 'bg-slate-800' : 'bg-white'
          } shadow-xl`}>
            {/* Success Icon */}
            <div className="flex justify-center mb-6">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
                theme === 'dark' ? 'bg-green-900/30' : 'bg-green-100'
              }`}>
                <svg
                  className="w-12 h-12 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>

            {/* Heading */}
            <h1 className={`text-3xl md:text-4xl font-bold text-center mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Thank You for Your Review
            </h1>

            {/* Message */}
            <div className={`text-center mb-8 space-y-4 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              <p className="text-lg">
                Your review has been submitted and is now being reviewed by our moderation team.
              </p>
              
              <p>
                We appreciate you taking the time to share your experience. Your insights will help future students make more informed decisions about their unit selections and better prepare for what lies ahead.
              </p>
              
              <p>
                By contributing to this community, you&apos;re helping improve study outcomes and academic attainment for students who come after you. That&apos;s something worth being proud of.
              </p>
              
              <p className="text-sm italic">
                Your review will typically be published within 24-48 hours, pending moderation.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/universities"
                className={`px-8 py-3 rounded-xl font-semibold text-center transition-all ${
                  theme === 'dark'
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                Browse Universities
              </Link>
              <Link
                href="/"
                className={`px-8 py-3 rounded-xl font-semibold text-center transition-all ${
                  theme === 'dark'
                    ? 'bg-slate-700 text-gray-200 hover:bg-slate-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
