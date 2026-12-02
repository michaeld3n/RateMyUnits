'use client';

import { useTheme } from '@/contexts/ThemeContext';



export default function TermsOfServicePage() {
  const { theme } = useTheme();

  return (
    <>
      <main data-format="policy" className={`min-h-screen pt-16 md:pt-28 pb-6 md:pb-20 ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        <div className="max-w-4xl mx-auto px-2 md:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-3 md:mb-12">
            <h1 className={`text-lg md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-1 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Terms of Service
            </h1>
            <p className={`text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Last Updated: December 12, 2025
            </p>
          </div>

          <details className="reading-nav"><summary>On this page</summary><nav aria-label="On this page"><a href="#welcome-to-ratemyunits">Welcome to RateMyUnits</a><a href="#submitting-reviews">Submitting Reviews</a><a href="#what-you-can-t-do">What You Can't Do</a><a href="#the-important-stuff-please-read">The Important Stuff (Please Read!)</a><a href="#questions">Questions?</a></nav></details>
          {/* Content */}
          <div className={`space-y-3 md:space-y-8 text-sm lg:text-base leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            
            {/* Agreement */}
            <section>
              <h2 id="welcome-to-ratemyunits" className={`text-xs md:text-lg lg:text-xl xl:text-2xl font-bold mb-1.5 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Welcome to RateMyUnits
              </h2>
              <p className="mb-1.5 md:mb-4">
                RateMyUnits is a free platform for students to anonymously share and read reviews of university units. By using this site, you agree to these simple terms. If you don't agree, please don't use the site.
              </p>
              <p>
                We may update these terms occasionally. We'll post any changes here, and continuing to use the site means you accept the updates.
              </p>
            </section>

            {/* Review Submission */}
            <section>
              <h2 id="submitting-reviews" className={`text-xs md:text-lg lg:text-xl xl:text-2xl font-bold mb-1.5 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Submitting Reviews
              </h2>
              <p className="mb-1.5 md:mb-4">
                You can submit a guest review under a display name or as Anonymous Student. Signed-in students can use their username. When you submit a review:
              </p>
              <ul className="list-disc list-inside space-y-0.5 md:space-y-2 mb-1.5 md:mb-4">
                <li>You must have actually taken the unit you're reviewing</li>
                <li>Your review should be honest and based on your real experience</li>
                <li>Don't submit multiple reviews for the same unit</li>
                <li>Be respectful - no personal attacks or harassment</li>
                <li>Don't post spam or fake reviews</li>
              </ul>
              <p className="mb-4">
                <strong>Once submitted, reviews become part of the public database.</strong> We moderate all reviews before publishing them. We can reject, edit, or remove any review that breaks these rules.
              </p>
              <p>
                We may ask you to verify you took the unit (student ID, transcript, or uni email). If you can't verify, we'll reject the review.
              </p>
            </section>

            {/* What You Can't Do */}
            <section>
              <h2 id="what-you-can-t-do" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                What You Can't Do
              </h2>
              <p className="mb-4">Don't:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Post fake or paid reviews</li>
                <li>Harass instructors or other students</li>
                <li>Use bots or scrapers</li>
                <li>Try to hack or break the site</li>
                <li>Copy our website design or code</li>
                <li>Spam or manipulate ratings</li>
              </ul>
              <p className="mt-4">
                If you violate these rules, we'll block your IP address or email domain.
              </p>
            </section>

            {/* The Important Stuff */}
            <section>
              <h2 id="the-important-stuff-please-read" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                The Important Stuff (Please Read!)
              </h2>
              
              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Reviews Are Just Opinions
              </h3>
              <p className="mb-4">
                All reviews are personal opinions from individual students. We try to moderate for fake reviews, but we can't guarantee every review is accurate. <strong>Use reviews as a guide, not gospel.</strong> Your experience might be totally different!
              </p>

              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                We're Not Responsible For Your Grades
              </h3>
              <p className="mb-4">
                Don't blame us if you pick a unit based on reviews and it doesn't go well. You make your own enrollment decisions. We're just providing a platform for students to share opinions.
              </p>

              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Site Might Go Down Sometimes
              </h3>
              <p className="mb-4">
                The site is provided "as is" - we don't guarantee it'll always work perfectly or be available 24/7. We'll do our best to keep it running smoothly!
              </p>
            </section>

            {/* Questions? */}
            <section>
              <h2 id="questions" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Questions?
              </h2>
              <p className="mb-4">
                If you have questions about these terms, reach out:
              </p>
              <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-900 border border-slate-800' : 'bg-white border border-gray-200'}`}>
                <p className="mb-2"><strong>Email:</strong> <a href="mailto:contact@ratemyunits.com" className="text-blue-600 hover:text-blue-700 underline">contact@ratemyunits.com</a></p>
                <p><strong>Response Time:</strong> Usually within 48 hours</p>
              </div>
            </section>

            {/* Bottom Line */}
            <section className={`p-6 rounded-xl border-2 ${theme === 'dark' ? 'bg-blue-950 border-blue-800' : 'bg-blue-50 border-blue-200'}`}>
              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Bottom Line
              </h3>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Be honest, be respectful, don't spam or post fake reviews. We're all here to help students make better decisions about their units. By using RateMyUnits, you agree to these simple terms. That's it! 🎓
              </p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
