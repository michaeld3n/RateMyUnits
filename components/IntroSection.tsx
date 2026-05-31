'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';

export default function IntroSection() {
  const { theme } = useTheme();

  const steps = [
    {
      number: '1',
      title: 'Search a unit',
      description: 'Find your university and browse units by code or name',
      icon: '🔍'
    },
    {
      number: '2',
      title: 'Scan the scores',
      description: 'Check ratings for difficulty, quality, and workload',
      icon: '📊'
    },
    {
      number: '3',
      title: 'Add your experience',
      description: 'Help others by sharing your honest review',
      icon: '✍️'
    }
  ];

  return (
    <div className={`pt-4 md:pt-8 lg:pt-16 px-4 md:px-6 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <div className="max-w-6xl mx-auto">
        
        {/* Value Strip */}
        <div className="text-center mb-4 md:mb-8 lg:mb-16">
          <h2 className={`text-base md:text-2xl lg:text-3xl xl:text-4xl font-bold mb-1 md:mb-2 lg:mb-3 px-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Public student reviews for better academic decisions
          </h2>
          <p className={`text-xs md:text-base lg:text-lg px-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Make better choices with real feedback from students.
          </p>
        </div>

        {/* How it works */}
        <div className="mb-4 md:mb-8 lg:mb-12">
          <h3 className={`text-sm md:text-xl lg:text-2xl font-semibold text-center mb-3 md:mb-6 lg:mb-8 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            How it works
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 lg:gap-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className={`p-3 md:p-5 lg:p-6 rounded-lg md:rounded-xl border shadow-sm ${
                  theme === 'dark'
                    ? 'bg-slate-800 border-slate-700'
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-1 md:mb-2">
                  <span className="text-lg md:text-2xl lg:text-3xl">{step.icon}</span>
                  <div className={`text-[10px] md:text-xs lg:text-sm font-bold px-1.5 md:px-2 lg:px-2.5 py-0.5 rounded-full ${
                    theme === 'dark' ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'
                  }`}>
                    Step {step.number}
                  </div>
                </div>
                <h4 className={`text-sm md:text-lg lg:text-xl font-semibold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {step.title}
                </h4>
                <p className={`text-xs md:text-sm lg:text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Trust note */}
        <div className={`text-center mb-3 md:mb-6 lg:mb-10 py-2 md:py-3 lg:py-4 px-3 md:px-4 lg:px-6 rounded-lg md:rounded-xl border ${
          theme === 'dark'
            ? 'bg-slate-800/50 border-slate-700'
            : 'bg-blue-50 border-blue-200'
        }`}>
          <p className={`text-xs md:text-sm lg:text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            🛡️ All reviews are moderated and focused on unit content, teaching quality, and workload.
          </p>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-2 md:gap-3 lg:gap-4 px-2">
          <Link
            href="/universities"
            className="w-full sm:w-auto px-4 md:px-6 lg:px-8 py-2 md:py-2.5 lg:py-3 rounded-lg md:rounded-xl font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-md text-center text-xs md:text-sm lg:text-base"
          >
            Find a unit
          </Link>
          <Link
            href="/about"
            className={`w-full sm:w-auto px-4 md:px-6 lg:px-8 py-2 md:py-2.5 lg:py-3 rounded-lg md:rounded-xl font-semibold transition-colors border text-center text-xs md:text-sm lg:text-base ${
              theme === 'dark'
                ? 'border-slate-600 text-gray-300 hover:bg-slate-800'
                : 'border-gray-300 text-gray-700 hover:bg-gray-100'
            }`}
          >
            About us
          </Link>
        </div>
      </div>

      {/* Resources Feature Section */}
      <div className={`mt-4 md:mt-8 lg:mt-16 -mx-4 md:-mx-6 px-4 md:px-6 py-6 md:py-10 lg:py-16 ${
        theme === 'dark'
          ? 'bg-slate-800/60'
          : 'bg-slate-100'
      }`}>
        <div className="max-w-6xl mx-auto">
          {/* Heading */}
          <div className="text-center mb-4 md:mb-8 lg:mb-12">
            <h2 className={`text-base md:text-2xl lg:text-3xl xl:text-4xl font-bold mb-1 md:mb-2 lg:mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              New Feature! Free Study Resources, Shared by Students
            </h2>
            <p className={`text-xs md:text-base lg:text-lg max-w-2xl mx-auto px-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Access past papers, lecture notes, cheat sheets and more. All uploaded by students, and completely free.
            </p>
          </div>

          {/* Resource feature cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 lg:gap-6 mb-4 md:mb-8 lg:mb-10">
            {[
              {
                icon: '📂',
                title: 'Browse for free',
                description: 'Past exams, assignment guides, lecture notes, practicals; there\'s no paywall and no signup required.',
              },
              {
                icon: '📤',
                title: 'Upload your own',
                description: 'Help future students by sharing your notes or resources after you\'ve finished a unit.',
              },
              {
                icon: '⭐',
                title: 'Community rated',
                description: 'Helpful votes surface the best resources to the top, so you always find quality first.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className={`p-3 md:p-5 lg:p-6 rounded-lg md:rounded-xl border shadow-sm ${
                  theme === 'dark'
                    ? 'bg-slate-900 border-slate-700'
                    : 'bg-white border-gray-200'
                }`}
              >
                <span className="text-lg md:text-2xl lg:text-3xl mb-1 md:mb-2 block">{item.icon}</span>
                <h4 className={`text-sm md:text-lg lg:text-xl font-semibold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {item.title}
                </h4>
                <p className={`text-xs md:text-sm lg:text-base ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="flex justify-center">
            <Link
              href="/universities"
              className="px-4 md:px-6 lg:px-8 py-2 md:py-2.5 lg:py-3 rounded-lg md:rounded-xl font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-md text-xs md:text-sm lg:text-base"
            >
              Browse Resources
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
