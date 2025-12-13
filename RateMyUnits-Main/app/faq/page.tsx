'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FAQ from '@/components/FAQ';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';

export default function FAQPage() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages, backgroundEnabled } = useBackground();

  return (
    <>
      <Header />
      <main className="min-h-screen flex-1 pt-28 pb-16 px-6 relative overflow-hidden">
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
          <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className={`text-5xl font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Frequently Asked Questions
            </h1>
            <p className={`text-lg ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Everything you need to know about RateMyUnits
            </p>
          </div>

          {/* FAQ Accordion */}
          <FAQ />

          {/* Bottom CTA */}
          <div className={`mt-12 p-6 rounded-xl text-center border-2 ${
            theme === 'dark'
              ? 'bg-blue-900/20 border-blue-600'
              : 'bg-blue-50 border-blue-300'
          }`}>
            <p className={`font-semibold mb-2 ${
              theme === 'dark' ? 'text-blue-200' : 'text-blue-900'
            }`}>
              Still have questions?
            </p>
            <p className={`text-sm mb-4 ${
              theme === 'dark' ? 'text-blue-300' : 'text-blue-700'
            }`}>
              We&apos;re here to help! Reach out to us anytime.
            </p>
            <a
              href="/contact"
              className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-xl transition-all"
            >
              Contact Us
            </a>
          </div>
        </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
