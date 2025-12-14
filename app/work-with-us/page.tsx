'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { motion } from 'framer-motion';

export default function WorkWithUsPage() {
  const { theme } = useTheme();

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
      <Header />

      <main className="relative pt-16 md:pt-32 pb-6 md:pb-20 px-2 md:px-6">
        <div className="max-w-4xl mx-auto">
          
          {/* Hero Section */}
          <motion.div 
            className="text-center mb-4 md:mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className={`text-lg md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-1.5 md:mb-6 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Work With Us 🤝
            </h1>
            <p className={`text-[10px] md:text-base lg:text-xl px-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Join us in building the future of student-driven university reviews
            </p>
          </motion.div>

          {/* Student-Run Section */}
          <motion.div 
            className={`p-2.5 md:p-6 lg:p-8 rounded-lg md:rounded-2xl mb-2 md:mb-8 ${
              theme === 'dark' 
                ? 'bg-slate-900/50 border border-slate-800' 
                : 'bg-white border border-gray-200'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-1.5 md:gap-3 mb-2 md:mb-4">
              <span className="text-base md:text-3xl lg:text-4xl">🎓</span>
              <h2 className={`text-xs md:text-2xl lg:text-3xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                We're Student-Run
              </h2>
            </div>
            <p className={`text-xs md:text-sm lg:text-base xl:text-lg leading-relaxed ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              RateMyUnits is built by students, for students. This platform started due to a constant observation of the demand for a site in which students (particularly new students) are able to be prepared and confident in their unit selections; or, if they are about to take a mandatory unit, learn some pieces of advice from past students. We saw a need for honest, transparent reviews that help students make better decisions in their academic journey. We aim to empower every student with the knowledge and insights they need to succeed in their studies.
            </p>
          </motion.div>

          {/* Follow Us Section */}
          <motion.div 
            className={`p-4 md:p-6 lg:p-8 rounded-xl md:rounded-2xl mb-4 md:mb-8 ${
              theme === 'dark' 
                ? 'bg-gradient-to-br from-purple-900/30 to-pink-900/30 border border-purple-700/30' 
                : 'bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <span className="text-2xl md:text-3xl lg:text-4xl">📱</span>
              <h2 className={`text-lg md:text-2xl lg:text-3xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Follow Our Journey
              </h2>
            </div>
            <p className={`text-xs md:text-sm lg:text-base xl:text-lg mb-4 md:mb-6 leading-relaxed ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Stay updated with the latest features, university additions, and student success stories. Follow us on Instagram for behind-the-scenes content, tips, and community highlights!
            </p>
            <a
              href="https://instagram.com/ratemyunits"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-lg md:rounded-xl text-sm md:text-base font-semibold transition-all transform hover:scale-105 cursor-pointer ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white'
              }`}
            >
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              Follow @ratemyunits
            </a>
          </motion.div>

          {/* Help Us Grow Section */}
          <motion.div 
            className={`p-4 md:p-6 lg:p-8 rounded-xl md:rounded-2xl mb-4 md:mb-8 ${
              theme === 'dark' 
                ? 'bg-gradient-to-br from-blue-900/30 to-cyan-900/30 border border-blue-700/30' 
                : 'bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <span className="text-2xl md:text-3xl lg:text-4xl">🚀</span>
              <h2 className={`text-lg md:text-2xl lg:text-3xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Help Us Grow
              </h2>
            </div>
            <p className={`text-xs md:text-sm lg:text-base xl:text-lg mb-3 md:mb-4 leading-relaxed ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              What started as a single-person project has grown into a team of 3 - a full-stack developer and two marketing managers. We're now looking to expand, especially in <strong>marketing and content creation</strong>! If you're passionate about social media, student outreach, or creative storytelling, we'd love to hear from you.
            </p>
            <div className={`space-y-2 md:space-y-3 mb-4 md:mb-6 text-xs md:text-sm lg:text-base ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              <div className={`flex items-start gap-2 md:gap-3 p-3 md:p-4 rounded-lg ${
                theme === 'dark' ? 'bg-blue-900/20 border border-blue-700/30' : 'bg-blue-50 border border-blue-200'
              }`}>
                <span className="text-lg md:text-xl lg:text-2xl">📢</span>
                <div>
                  <h3 className="font-semibold text-sm md:text-base lg:text-lg mb-1">Marketing & Outreach ⭐ </h3>
                  <p className="text-xs md:text-sm">Help us reach more students and universities across Australia and New Zealand. We're especially looking for social media managers and campus ambassadors!</p>
                </div>
              </div>
              <div className={`flex items-start gap-2 md:gap-3 p-3 md:p-4 rounded-lg ${
                theme === 'dark' ? 'bg-blue-900/20 border border-blue-700/30' : 'bg-blue-50 border border-blue-200'
              }`}>
                <span className="text-lg md:text-xl lg:text-2xl">✍️</span>
                <div>
                  <h3 className="font-semibold text-sm md:text-base lg:text-lg mb-1">Content Creation ⭐</h3>
                  <p className="text-xs md:text-sm">Create engaging social media content, blog posts, student guides, and reels. Help us build a vibrant student community online!</p>
                </div>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <span className="text-lg md:text-xl lg:text-2xl">🎨</span>
                <div>
                  <h3 className="font-semibold text-sm md:text-base lg:text-lg mb-1">Design</h3>
                  <p className="text-xs md:text-sm">Help improve our UI/UX and create visual assets for our community.</p>
                </div>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <span className="text-lg md:text-xl lg:text-2xl">💻</span>
                <div>
                  <h3 className="font-semibold text-sm md:text-base lg:text-lg mb-1">Development</h3>
                  <p className="text-xs md:text-sm">Contribute to new features, bug fixes, and technical improvements.</p>
                </div>
              </div>
            </div>
            <a
              href="/contact"
              className={`inline-flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-lg md:rounded-xl text-sm md:text-base font-semibold transition-all transform hover:scale-105 cursor-pointer ${
                theme === 'dark'
                  ? 'bg-blue-600 hover:bg-blue-500 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              Get In Touch
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </motion.div>

          {/* Why Join Us Section */}
          <motion.div 
            className={`p-4 md:p-6 lg:p-8 rounded-xl md:rounded-2xl ${
              theme === 'dark' 
                ? 'bg-slate-900/50 border border-slate-800' 
                : 'bg-white border border-gray-200'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <span className="text-2xl md:text-3xl lg:text-4xl">✨</span>
              <h2 className={`text-lg md:text-2xl lg:text-3xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Why Join Us?
              </h2>
            </div>
            <div className={`grid md:grid-cols-2 gap-3 md:gap-4 text-xs md:text-sm lg:text-base ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              <div className="flex items-start gap-2">
                <span className="text-green-500 text-base md:text-lg lg:text-xl">✓</span>
                <p>Gain real-world experience in tech and marketing</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-500 text-base md:text-lg lg:text-xl">✓</span>
                <p>Build your portfolio with impactful projects</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-500 text-base md:text-lg lg:text-xl">✓</span>
                <p>Make a difference in the student community</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-500 text-base md:text-lg lg:text-xl">✓</span>
                <p>Flexible commitment - work around your studies</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-500 text-base md:text-lg lg:text-xl">✓</span>
                <p>Connect with passionate students building something meaningful</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-500 text-base md:text-lg lg:text-xl">✓</span>
                <p>Be part of something bigger from the ground up</p>
              </div>
            </div>
          </motion.div>

        </div>
      </main>

      <Footer />
    </div>
  );
}