'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';

export default function GuidelinesPage() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages, backgroundEnabled } = useBackground();

  return (
    <>
      <Header />
      <main className="min-h-screen mx-auto max-w-4xl px-6 py-10 pt-28 relative overflow-hidden">
        {/* Hero Background Images - spans entire page */}
        {backgroundEnabled && backgroundImages.map((img, index) => (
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
        {backgroundEnabled && (
          <div 
            className={theme === 'dark' ? 'bg-black/30' : 'bg-white/30'}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: -10,
            }}
          />
        )}

        <div className="relative z-10">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className={`text-4xl md:text-5xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Content/Moderation Policy
          </h1>
          <p className={`text-lg max-w-2xl mx-auto ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            RateMyUnits helps students choose better. To keep it fair and legal, please follow these rules.
          </p>
        </div>

        {/* Main Guidelines */}
        <div className={`rounded-2xl p-8 mb-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} shadow-lg`}>
          <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Our Guidelines
          </h2>
          <ol className={`space-y-4 list-decimal pl-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            <li>
              <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>Focus on the unit, not people.</strong> Discuss materials, assessments, workload, difficulty, and support. Do not name or attack staff or students.
            </li>
            <li>
              <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>Be specific and constructive.</strong> Give examples (e.g., &quot;Weekly quizzes aligned with lectures&quot;).
            </li>
            <li>
              <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>No personal information (PII).</strong> Never include names, emails, IDs, phone numbers, or screenshots with PII.
            </li>
            <li>
              <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>No hate, harassment, or threats.</strong> Content targeting protected categories or inciting harm is removed.
            </li>
            <li>
              <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>Truthful and fair.</strong> Don&apos;t present rumours as facts; avoid defamatory language.
            </li>
            <li>
              <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>Original content only.</strong> Don&apos;t paste copyrighted/private material.
            </li>
            <li>
              <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>One experience per review.</strong> No duplicates or brigading.
            </li>
            <li>
              <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>Moderation & takedowns.</strong> We may redact, reject, or remove content. You can flag a review for review.
            </li>
          </ol>
        </div>

        {/* What Belongs */}
        <div className={`rounded-2xl p-8 mb-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} shadow-lg`}>
          <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            What belongs in a good review
          </h2>
          <ul className={`list-disc space-y-2 pl-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            <li>Workload (hours/week) and assessment structure</li>
            <li>Clarity of materials and alignment of lectures/exams</li>
            <li>Availability of support/resources (labs, forums, consults)</li>
            <li>What you&apos;d do differently next time</li>
          </ul>
        </div>

        {/* What Doesn't Belong */}
        <div className={`rounded-2xl p-8 mb-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} shadow-lg`}>
          <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            What doesn&apos;t belong
          </h2>
          <ul className={`list-disc space-y-2 pl-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            <li>Names or identifying details of staff/students</li>
            <li>Accusations about individuals or off-topic rants</li>
            <li>Private documents, chats, or links with PII</li>
          </ul>
        </div>

        {/* Review Process */}
        <div className={`rounded-2xl p-8 mb-8 ${theme === 'dark' ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-800' : 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200'}`}>
          <div className="flex items-start gap-4">
            <div className="text-3xl">🛡️</div>
            <div>
              <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Review Process & Moderation
              </h2>
              <p className={`mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                All reviews submitted to RateMyUnits go through a moderation process before being published. Our team reviews each submission to ensure it meets our community guidelines.
              </p>
              <p className={`mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>Reviews that violate these guidelines will be rejected.</strong> This includes reviews that name individuals, contain personal information, include hateful content, or fail to focus on the unit itself.
              </p>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                We aim to keep RateMyUnits a safe, helpful, and legal platform for students. Thank you for helping us maintain a respectful community!
              </p>
            </div>
          </div>
        </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
