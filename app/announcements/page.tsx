'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';

export default function AnnouncementsPage() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages, backgroundEnabled } = useBackground();

  const announcements = [
    {
      id: 12,
      type: 'Update',
      title: 'Back from Vacation - Mobile Refinements & About Page Updates',
      date: '10 Jan 2026',
      content: 'Happy New Year. Just got back from vacation and resumed work on improving the site.\n\n**What\'s New:**\n• **Region Pages Mobile Optimization**: The Australia and New Zealand region pages are now ultra-compact for mobile. Everything you see on desktop is now miniaturized to fit perfectly on your phone - 3-column grids, tiny university cards, the whole package. It\'s dense but readable.\n\n• **About Page Vision Update**: Rewrote "The Vision" section to better explain why RateMyUnits is different. Focused on our 12 comprehensive rating components and the fact that we review units, not lecturers. This distinction matters for understanding your actual study experience.\n\n• **Button & Text Centering**: Fixed a bunch of small alignment issues on the region pages. All those "View Units" and "Suggest a University" buttons now have properly centered text.\n\nUni 2026 starts soon and we will begin a marketing push very soon. Ads have now launched but is fully managed by google adsense (crawler bot placement) as of now. Will plan better ad placement and restrict the amount of them soon. Our main aim now is to increase the natural traffic, SEO and the amount of reviews on the site.',
      badge: 'Updated'
    },
    {
      id: 11,
      type: 'Update',
      title: 'Mobile Optimization Complete',
      date: '14 Dec 2025',
      content: 'Comprehensive mobile optimization across the entire site is now complete. All pages have been refined for mobile devices with consistent sizing, improved layouts, and better touch interactions on any screen size.',
      badge: 'Updated'
    },
    {
      id: 10,
      type: 'Major Update',
      title: 'Complete Platform Revamp: Search, Mobile & Infrastructure',
      date: '12 Dec 2025',
      content: 'I\'ve just deployed the largest update to RateMyUnits yet. This isn\'t just a facelift; it\'s a complete revamp of the platform\'s core.\n\n**Global Search & Navigation:**\nFinally added a powerful global search bar. You can now search for both Units and Universities instantly. I\'ve also added visual themes for each university (Orange for USYD, Gold for UNSW, Blue for UoA) to make navigation intuitive.\n\n**Mobile Experience:**\nThe site is now semi-optimized for mobile. I\'ve rebuilt the header, footer, and unit cards to work better on your phone, but there are still a lot of errors and edge cases I\'m working through. Bear with me!\n\n**Review Quality:**\nI\'ve updated the display logic to filter out "empty" reviews. You\'ll now only see reviews that actually have text or tips, keeping the feed high-quality and helpful.\n\n**Under the Hood:**\nMassive database optimization, security patches, and better analytics. I also wrote about 5 new documentation guides to help keep development moving fast.\n\n**Long Term Plans:**\nLooking ahead, I\'m planning for full mobile integration and potentially an account system to make managing your reviews easier.\n\nThis sets the stage for the final push before the holidays. Enjoy the new look!',
      badge: 'Major'
    },
    {
      id: 9,
      type: 'Feature',
      title: 'University of Auckland Units Now Available',
      date: '5 Dec 2025',
      content: 'The University of Auckland is now fully integrated into RateMyUnits with 147+ units across all major faculties!\n\n**Coverage:**\n• Engineering (48 units): Mechanical, Electrical, Civil, Computer Systems, Software, Mechatronics\n• Business (36 units): Accounting, Economics, Marketing, Finance, Information Systems\n• Science (31 units): Computer Science, Mathematics, Statistics, Physics, Chemistry\n• Arts & Education (22 units): English, History, Philosophy, Media, Communication\n• Law (10 units): Criminal, Torts, Contract, Property, Equity, Evidence\n\nComplete with 7 faculties, 107 majors/subjects, and full search integration. All unit pages are live and ready for reviews!',
      badge: 'New'
    },
    {
      id: 7,
      type: 'Update',
      title: 'Major UI/UX Improvements & Backend Infrastructure Updates',
      date: '5 Dec 2025',
      content: 'Comprehensive platform update addressing critical UI/UX improvements, backend integrations, and infrastructure enhancements.\n\n**Frontend Improvements:**\n• **Dynamic Background System**: Implemented rotating background images across all pages with optimized performance and smooth transitions\n• **Navigation Enhancement**: Refined "Show More/Less/All Units" button logic with improved state management and user control\n• **Review Voting System**: Deployed helpful/unhelpful voting mechanism to surface high-quality reviews and improve content curation\n• **Loading States**: Integrated loading animations throughout the platform for better user feedback during data operations\n• **Typography Refinement**: Removed gradient text from review headings and optimized readability across all components\n• **Bug Resolution**: Fixed scroll behavior inconsistencies, navigation issues, and various UI edge cases\n• **Consistent Design Language**: Applied unified background system to contact page and other auxiliary pages\n\n**Backend & Analytics:**\n• **Umami Analytics Integration**: Deployed privacy-focused analytics system for tracking user engagement and site performance\n• **Database Schema Optimization**: Finalized review data structure and voting system architecture in preparation for SUPABASE connection\n• **Performance Monitoring**: Implemented tracking for page load times and user interaction patterns\n\nThese updates represent significant progress toward platform stability and production readiness. Further backend integration and performance optimization ongoing.',
      badge: 'Updated'
    },
    {
      id: 8,
      type: 'Dev Note',
      title: 'Development Timeline & Launch Plans',
      date: '25 Nov 2025',
      content: 'I just finished final exams so I finally have time to fully work on the site.\n\nShell and core of the site is done, SUPABASE not yet connected as I want to make sure of the data structure before beginning to start allowing reviews, but final fixes and deploys should be done soon.\n\nLeaving for holiday on 18/12/2025 - before then:\n• Final bug fixes and performance optimizations\n• Backend integration completion\n• Review moderation system finalization\n• Additional UI/UX refinements\n\nAlso got a bunch of friends to commit to being marketing fodder for me.',
      badge: 'Important'
    },
    {
      id: 1,
      type: 'Feature',
      title: 'New Information Resources: FAQ & Scoring Guide',
      date: '28 Oct 2025',
      content: 'To address confusion on the workings of the site, two major information resources have been added to the platform. The comprehensive FAQ section addresses common questions about review submission, moderation policies, and platform functionality. A dedicated "How We Score" page provides detailed explanations of the 12-category rating system: six Academic categories and six Student Experience categories. For now, these categories will stay, I believe they encompass most of the things that students need to know (can rate on) for a unit of study.\n\nBoth resources are accessible via the footer navigation (where the announcement page is found).',
      badge: 'New'
    },
    {
      id: 2,
      type: 'Feature',
      title: 'Community Guidelines & Review Quality Standards',
      date: '26 Oct 2025',
      content: 'A comprehensive community guideline has been implemented to maintain review quality and platform integrity. The guideline establishes clear standards for constructive, respectful, and honest feedback while explicitly prohibiting personal attacks, spam, and discriminatory content.\nAll reviewers must now acknowledge these guidelines via a mandatory checkbox before submission. This requirement complements the existing moderation process, ensuring all published reviews meet established quality standards.\nAll reviews are (as of now) manually reviewed, thus reviews against the guidelines will be rejected.\nAlso note that as of now, the backend is not yet connected, so all this is for future planning 🙂',
      badge: 'Important'
    },
    {
      id: 4,
      type: 'Feature',
      title: 'Expanded Contact Options & Unit Suggestions',
      date: '24 Oct 2025',
      content: 'Because the demand of Units are not very easily calculable, a "Suggest a Unit" option has been added to the contact form to facilitate platform expansion. Students can submit requests for missing units that they want to review, or in the future, read reviews on. All submissions are reviewed and prioritized based on demand. The contact form continues to handle bug reports, feature requests, and general inquiries as part of the platform\'s community-driven development approach.',
      badge: 'New'
    },
    {
      id: 6,
      type: 'Dev Note',
      title: 'Beta v0.9 UI Testing Release',
      date: '16 Oct 2025',
      content: 'The RateMyUnits Beta v0.9 has launched with support for three universities (Uni Sydney, Uni Auckland, and UNSW) covering approximately 60+ units. Right now, the site will only incorporate these three universities (as I have friends at them, and I attend one of them)\n\nThe current stage of the beta release is mostly focused on UI and UX development and feedback, because the backend (SUPABASE) is not yet connected (although it is almost done).\nLooking for feedback on the \'Rating Components\' (the 12 components of rating for each unit). Just making sure that these 12 components encompass most if not all there is to rate a unit on. Also feedback on the review process (it should be optimized and satisfying such that people are motivated to leave reviews, and not make it feel like a chore).\nPlease leave feedback through the contact us form!!!',
      badge: 'Launch'
    }
  ];

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'New':
        return theme === 'dark' ? 'bg-green-900/50 text-green-300 border-green-600' : 'bg-green-100 text-green-800 border-green-300';
      case 'Updated':
        return theme === 'dark' ? 'bg-blue-900/50 text-blue-300 border-blue-600' : 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Important':
        return theme === 'dark' ? 'bg-orange-900/50 text-orange-300 border-orange-600' : 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Fixed':
        return theme === 'dark' ? 'bg-purple-900/50 text-purple-300 border-purple-600' : 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Launch':
        return theme === 'dark' ? 'bg-pink-900/50 text-pink-300 border-pink-600' : 'bg-pink-100 text-pink-800 border-pink-300';
      case 'Major':
        return theme === 'dark' ? 'bg-red-900/50 text-red-300 border-red-600' : 'bg-red-100 text-red-800 border-red-300';
      default:
        return theme === 'dark' ? 'bg-gray-800 text-gray-300 border-gray-600' : 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Feature':
        return '';
      case 'Update':
        return '';
      case 'Patch':
        return '';
      case 'Dev Note':
        return '';
      default:
        return '';
    }
  };

  return (
    <>
      <Header />
      <main className={`min-h-screen flex flex-col pt-16 md:pt-28 pb-6 md:pb-16 px-2 md:px-6 relative overflow-hidden ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        
        <div className="relative z-10 flex-1">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-3 md:mb-12">
            <h1 className={`text-lg md:text-4xl lg:text-5xl font-bold mb-1 md:mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Announcements
            </h1>
            <p className={`text-[10px] md:text-sm lg:text-lg px-2 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Latest updates, features, and patch notes from the RateMyUnits team
            </p>
          </div>

          {/* Announcements Timeline */}
          <div className="space-y-2 md:space-y-6">
            {announcements.map((announcement, index) => (
              <div
                key={announcement.id}
                className={`rounded-lg md:rounded-xl p-2.5 md:p-6 border-2 transition-all hover:shadow-lg ${
                  theme === 'dark'
                    ? 'bg-slate-800/90 border-slate-700 hover:border-slate-600'
                    : 'bg-white/95 border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5 md:gap-4 mb-1.5 md:mb-3">
                  <div>
                    <h3 className={`text-xs md:text-lg lg:text-xl font-bold mb-0.5 ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {announcement.title}
                    </h3>
                    <p className={`text-[9px] md:text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      {announcement.type} • {announcement.date}
                    </p>
                  </div>
                  <span className={`px-1.5 md:px-3 py-0.5 md:py-1 rounded-full text-[8px] md:text-xs font-semibold border whitespace-nowrap ${getBadgeColor(announcement.badge)}`}>
                    {announcement.badge}
                  </span>
                </div>
                <div className={`text-[10px] md:text-sm lg:text-base leading-tight md:leading-normal ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  {announcement.content.split('\n').map((paragraph, idx) => (
                    <p key={idx} className={idx > 0 ? 'mt-1.5 md:mt-3' : ''}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Info */}
          <div className={`mt-4 md:mt-12 p-2.5 md:p-6 rounded-lg md:rounded-xl border-2 text-center ${
            theme === 'dark'
              ? 'bg-slate-800/50 border-slate-700'
              : 'bg-white border-gray-200'
          }`}>
            <p className={`font-semibold mb-1 md:mb-2 text-xs md:text-base ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Stay Updated
            </p>
            <p className={`text-[9px] md:text-sm mb-2 md:mb-4 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Follow us on Instagram for the latest news and updates
            </p>
            <a
              href="https://www.instagram.com/ratemyunits"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-6 py-1.5 md:py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg text-[10px] md:text-sm hover:shadow-xl transition-all"
            >
              <svg className="w-3.5 h-3.5 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              @ratemyunits
            </a>
          </div>
        </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
