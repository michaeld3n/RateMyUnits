'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DecryptedText from '@/components/DecryptedText';
import { motion } from 'motion/react';

export default function AboutPage() {
  const { theme } = useTheme();

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6, ease: "easeOut" as const }
  };

  return (
    <div className={`min-h-screen relative overflow-hidden ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
      
      <div className="relative z-50 pointer-events-none">
        <div className="pointer-events-auto">
          <Header />
        </div>
      </div>
      <main className="pb-6 md:pb-16 relative z-10 pointer-events-none" style={{ paddingTop: 'calc(6rem - 2px)' }}>
        <div className="max-w-7xl mx-auto px-2 md:px-6 lg:px-8 xl:px-16">
        
          {/* Title */}
          <motion.div 
            {...fadeInUp}
            className={`text-center mb-2 md:mb-4 pointer-events-auto rounded-lg md:rounded-2xl py-2 md:py-4 px-2 md:px-4 ${
              theme === 'dark' ? '' : 'bg-white/95 backdrop-blur-md shadow-2xl'
            }`}
          >
            <h1 className={`text-lg md:text-4xl lg:text-5xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              About RateMy<span className="text-blue-600">Units</span>
            </h1>
          </motion.div>

          {/* Mission & Values Section */}
          <div className="pointer-events-auto mb-6 md:mb-16 space-y-3 md:space-y-8">
            {/* Mission Statement - Unified Card with Split Content */}
            <motion.div 
              {...fadeInUp}
              className={`relative p-2.5 md:p-6 lg:p-8 xl:p-10 rounded-lg md:rounded-2xl lg:rounded-3xl overflow-hidden group ${
                theme === 'dark' 
                  ? 'bg-slate-900/40 border border-slate-700/50 backdrop-blur-xl' 
                  : 'bg-white/60 border border-white/50 backdrop-blur-xl shadow-xl'
              }`}
            >
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10'
                  : 'bg-gradient-to-r from-blue-100/50 via-purple-100/50 to-pink-100/50'
              }`} />
              
              <div className="relative z-10">
                <div className="flex flex-col md:flex-row gap-5 md:gap-8 lg:gap-12">
                  {/* Left Side: The Origin */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3 lg:mb-4">
                      <span className="text-lg md:text-xl lg:text-2xl">🎓</span>
                      <h3 className={`text-sm md:text-base lg:text-lg font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                        The Origin
                      </h3>
                    </div>
                    <p className={`text-xs md:text-sm lg:text-base leading-relaxed font-light ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Developed by an engineering student at the University of Sydney, RateMyUnits aims to create a more connected and informed university community. Our mission is to provide current and prospective students with transparent, student-driven insights into academic units, enabling them to make well-informed decisions about their studies through honest reviews and feedback from past and present students.
                    </p>
                  </div>

                  {/* Divider (Desktop only) */}
                  <div className={`hidden md:block w-px self-stretch ${theme === 'dark' ? 'bg-slate-700/50' : 'bg-gray-200'}`}></div>

                  {/* Right Side: The Vision */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3 lg:mb-4">
                      <span className="text-lg md:text-xl lg:text-2xl">🚀</span>
                      <h3 className={`text-sm md:text-base lg:text-lg font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                        The Vision
                      </h3>
                    </div>
                    <div className={`text-[9px] md:text-[10px] lg:text-xs leading-relaxed font-light ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} space-y-1.5 md:space-y-2`}>
                      <p>
                        A university unit rating platform is not a new concept. However, as a student in Australia, the existing options are either too archaic, poorly maintained, or focused on professors rather than units. RateMyUnits takes a different approach by evaluating units across <span className={`font-semibold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>12 comprehensive components</span> that capture the entire student experience, from workload and assessment to teaching quality and real-world applicability.
                      </p>
                      <p>
                        Most importantly, we focus on <span className={`font-semibold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>units of study, not individual lecturers</span>. What matters most is the unit structure, content, and overall experience. For all the students on Reddit calling for a centralized platform, RateMyUnits is here to transform your university journey through real past student insights.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Section Divider */}
            <motion.div 
              {...fadeInUp}
              className="text-center py-6 md:py-8 lg:py-12"
            >
              <h2 className={`text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold mb-2 md:mb-3 lg:mb-4 bg-clip-text text-transparent bg-gradient-to-r ${
                theme === 'dark' ? 'from-blue-400 via-purple-400 to-pink-400' : 'from-blue-600 via-purple-600 to-pink-600'
              }`}>
                Why Choose RateMyUnits?
              </h2>
              <p className={`text-sm md:text-base lg:text-lg max-w-2xl mx-auto px-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Built by students, for students. Here's what makes our platform the most trusted source for university unit reviews.
              </p>
            </motion.div>

            {/* Core Features Grid - Modern Cards */}
            <div className="grid md:grid-cols-2 gap-4 md:gap-6">
              {[
                {
                  icon: "🔒",
                  title: "Anonymity & Verification",
                  desc: "All reviews are posted by real students; verified through evidence. However, personal identities and user information remain anonymous, as all verification evidence is deleted within 7 days. This system increases honesty as students may review without retribution; a win-win situation for past and future students."
                },
                {
                  icon: "📊",
                  title: "Student Reviews",
                  desc: "Each review includes the same, calculated unit 'components'; 12 dimensions on the experience one has when taking a university unit. Helping us quantify the qualitative experiences, in a systematic and consistent way."
                },
                {
                  icon: "💡",
                  title: "Informed Decisions",
                  desc: "For elective courses, browse RateMyUnits to see whether it is a good choice to take a unit or not. For mandatory units, browse the reviews and useful tips provided by past students!"
                },
                {
                  icon: "🤝",
                  title: "Community Driven",
                  desc: "RateMyUnits relies on the student community, and each individual's inputs. So join us, review on the site, and help us grow! Any units, universities or other features that you want to suggest? Contact us, and we will respond within a day!"
                }
              ].map((item, index) => (
                <motion.div 
                  key={index} 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`group relative p-4 md:p-6 lg:p-8 rounded-xl md:rounded-2xl lg:rounded-3xl transition-all duration-500 hover:-translate-y-1 ${
                    theme === 'dark' 
                      ? 'bg-slate-900/40 border border-slate-800 hover:border-slate-600 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]' 
                      : 'bg-white border border-gray-100 shadow-lg hover:shadow-2xl hover:border-blue-100'
                  }`}
                >
                  <div className={`absolute inset-0 rounded-xl md:rounded-2xl lg:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                    theme === 'dark' ? 'bg-gradient-to-br from-slate-800/50 to-transparent' : 'bg-gradient-to-br from-blue-50/50 to-transparent'
                  }`} />
                  
                  <div className="relative z-10">
                    <div className="text-3xl md:text-4xl lg:text-5xl mb-3 md:mb-4 lg:mb-6 transform group-hover:scale-110 transition-transform duration-300 origin-left">{item.icon}</div>
                    <h3 className={`text-base md:text-lg lg:text-xl font-bold mb-2 md:mb-3 lg:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {item.title}
                    </h3>
                    <p className={`text-xs md:text-sm lg:text-base leading-relaxed ${theme === 'dark' ? 'text-gray-400 group-hover:text-gray-300' : 'text-gray-600 group-hover:text-gray-700'} transition-colors`}>
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Privacy & Legal - Minimalist Section */}
            <motion.div 
              {...fadeInUp}
              className={`relative p-4 md:p-6 lg:p-8 rounded-xl md:rounded-2xl lg:rounded-3xl border overflow-hidden ${
                theme === 'dark' 
                  ? 'bg-slate-900/20 border-slate-800' 
                  : 'bg-gray-50/50 border-gray-200'
              }`}
            >
              <div className={`absolute top-0 left-0 w-1 h-full ${theme === 'dark' ? 'bg-blue-500' : 'bg-blue-600'}`} />
              <h3 className={`text-base md:text-lg lg:text-xl font-bold mb-2 md:mb-3 lg:mb-4 flex items-center gap-2 md:gap-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                <span className="text-xl md:text-2xl">⚖️</span> Privacy & Legal
              </h3>
              <p className={`text-xs md:text-sm lg:text-base leading-relaxed ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Our terms of use and policies are written in plain English and cover: what data we collect (e.g., account email, optional enrolment proof, usage analytics), how we use it, retention and deletion options, cookies/tracking, acceptable-use rules, intellectual property, and notice-and-takedown for defamation or copyright. We also outline jurisdiction, and how to contact us for privacy requests. You&apos;ll find Privacy Policy, Terms of Use, and Content Guidelines linked in the site footer on every page.
              </p>
            </motion.div>

            {/* Contact Us Section */}
            <motion.div 
              {...fadeInUp}
              className={`relative p-6 md:p-8 lg:p-10 rounded-xl md:rounded-2xl lg:rounded-3xl overflow-hidden group ${
                theme === 'dark' 
                  ? 'bg-gradient-to-br from-blue-900/30 via-purple-900/20 to-slate-900/40 border border-blue-700/30' 
                  : 'bg-gradient-to-br from-blue-50 via-purple-50 to-white border border-blue-200'
              }`}
            >
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5'
                  : 'bg-gradient-to-r from-blue-100/30 via-purple-100/30 to-pink-100/30'
              }`} />
              
              <div className="relative z-10 text-center">
                <div className="flex justify-center mb-4 md:mb-6">
                  <div className={`p-3 md:p-4 rounded-xl md:rounded-2xl ${theme === 'dark' ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                    <span className="text-2xl md:text-3xl lg:text-4xl">💬</span>
                  </div>
                </div>
                <h2 className={`text-xl md:text-2xl lg:text-3xl font-bold mb-2 md:mb-3 lg:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Get in Touch
                </h2>
                <p className={`text-sm md:text-base lg:text-lg mb-4 md:mb-6 max-w-2xl mx-auto px-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Have feedback, found a bug, or want to request new units, universities, or features? We'd love to hear from you!
                </p>
                <a 
                  href="mailto:contact@ratemyunits.com" 
                  className={`inline-block px-6 md:px-8 py-3 md:py-4 rounded-xl md:rounded-2xl font-semibold text-sm md:text-base lg:text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl ${
                    theme === 'dark' 
                      ? 'bg-blue-600 hover:bg-blue-500 text-white' 
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  Contact Us
                </a>
                <p className={`text-xs md:text-sm mt-3 md:mt-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                  We respond to all inquiries within 24 hours
                </p>
              </div>
            </motion.div>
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
