'use client';

import { useTheme } from '@/contexts/ThemeContext';



export default function PrivacyPolicyPage() {
  const { theme } = useTheme();

  return (
    <>
      <main data-format="policy" className={`min-h-screen pt-16 md:pt-28 pb-6 md:pb-20 ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        <div className="max-w-4xl mx-auto px-2 md:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-3 md:mb-12">
            <h1 className={`text-lg md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-1 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Privacy Policy
            </h1>
            <p className={`text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Last Updated: 2 December 2026
            </p>
          </div>

          <details className="reading-nav"><summary>On this page</summary><nav aria-label="On this page"><a href="#the-simple-version">The Simple Version</a><a href="#what-we-collect">What We Collect</a><a href="#how-we-use-it">How We Use It</a><a href="#who-sees-your-data">Who Sees Your Data</a><a href="#cookies-the-important-part">🍪 Cookies (The Important Part!)</a><a href="#security">Security</a><a href="#how-long-we-keep-data">How Long We Keep Data</a><a href="#your-rights-gdpr-ccpa">Your Rights (GDPR/CCPA)</a><a href="#ad-blocker-policy-future">🚫 Ad Blocker Policy (Future)</a><a href="#policy-updates">Policy Updates</a><a href="#questions">Questions?</a></nav></details>
          {/* Content */}
          <div className={`space-y-3 md:space-y-8 text-sm lg:text-base leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            
            {/* Introduction */}
            <section>
              <h2 id="the-simple-version" className={`text-xs md:text-lg lg:text-xl xl:text-2xl font-bold mb-1.5 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                The Simple Version
              </h2>
              <p className="mb-1.5 md:mb-4">
                Anyone can share a study resource as a guest or submit a guest review under a display name or as Anonymous Student. If you choose to sign in with Google, Supabase Auth processes your account email. Reviews submitted while signed in appear in your private history, including those you publish anonymously. Your saved units and resources are private to your account. Your Credits total is based on votes on your published reviews and resources. It is shown publicly next to reviews you post under your username. Reviews posted as Anonymous Student show only a rounded band (for example 25+ Credits) and never your username.
              </p>
              <ul className="list-disc list-inside space-y-0.5 md:space-y-2">
                <li><strong>Cookies</strong> - To remember your preferences (like dark mode) and measure site traffic</li>
                <li><strong>Analytics</strong> - To understand how people use the site and make it better</li>
                <li><strong>Advertising</strong> - RateMyUnits loads Google AdSense. Google may use cookies when serving and measuring ads.</li>
              </ul>
              <p className="mt-1.5 md:mt-4">
                That's basically it! Keep reading for the detailed version if you want more info.
              </p>
            </section>

            {/* What We Collect */}
            <section>
              <h2 id="what-we-collect" className={`text-xs md:text-lg lg:text-xl xl:text-2xl font-bold mb-1.5 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                What We Collect
              </h2>
              
              <h3 className={`text-sm md:text-base lg:text-lg xl:text-xl font-semibold mb-2 md:mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                When You Submit a Review
              </h3>
              <ul className="list-disc list-inside space-y-1 md:space-y-2 mb-2 md:mb-4">
                <li><strong>Review Content:</strong> Your ratings, comments, and unit feedback (posted under your username or anonymously)</li>
                <li><strong>Email (Optional):</strong> If you want a copy of your review emailed to you</li>
                <li><strong>Verification (Sometimes):</strong> Student ID or transcript to verify you took the unit (deleted within 30 days)</li>
              </ul>

              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Automatically Collected
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li><strong>Usage Data:</strong> Which pages you visit, how long you stay (via Google Analytics)</li>
                <li><strong>Basic Tech Info:</strong> Browser type, device type, screen size</li>
                <li><strong>IP Address:</strong> For security and preventing spam/abuse</li>
                <li><strong>Cookies:</strong> Small files to remember your preferences (see Cookie section below)</li>
              </ul>

              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                When You Contact Us
              </h3>
              <p className="mb-4">
                When you use our contact form, Resend delivers your name, reply email, subject and message to the team. Your message is separate from your public contributions.
              </p>
            </section>

            {/* How We Use It */}
            <section>
              <h2 id="how-we-use-it" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                How We Use It
              </h2>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Show Reviews:</strong> Display approved reviews to help other students</li>
                <li><strong>Fight Spam:</strong> Use IP addresses to prevent fake reviews and abuse</li>
                <li><strong>Make Site Better:</strong> Analyze usage patterns to improve features</li>
                <li><strong>Verify Legitimacy:</strong> Check that reviewers actually took the units they're reviewing</li>
                <li><strong>Remember Preferences:</strong> Save your theme choice (dark/light mode)</li>
                <li><strong>Respond to You:</strong> Reply if you contact us with questions</li>
                <li><strong>Show Ads:</strong> Display relevant ads to keep the site free</li>
              </ul>
            </section>

            {/* Who Sees Your Data */}
            <section>
              <h2 id="who-sees-your-data" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Who Sees Your Data
              </h2>
              
              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Public (Everyone)
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Your reviews and ratings (posted under your username or anonymously - no email shown)</li>
                <li>The date you posted the review</li>
              </ul>

              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Our Service Providers
              </h3>
              <p className="mb-4">We use these services to run the site:</p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li><strong>Supabase:</strong> Stores reviews in our database (secure, encrypted)</li>
                <li><strong>Google and Supabase Auth:</strong> Handle sign-in. Your review byline shows your chosen username or Anonymous Student. Your account page shows your university, registration date, Credits and saves.</li>
                <li><strong>Cloudflare R2:</strong> Hosts uploaded study files. Anyone with a public file link can read the file and any personal details you put inside it.</li>
                <li><strong>Resend:</strong> Delivers contact messages and requested review copies.</li>
                <li><strong>Netlify:</strong> Hosts the website</li>
                <li><strong>Google Analytics:</strong> Measures page views and navigation</li>
                <li><strong>Google AdSense:</strong> Provides advertising on the site</li>
              </ul>

              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                When Required by Law
              </h3>
              <p className="mb-4">
                We'll share data if legally required (court order, government request) or to protect the site from abuse.
              </p>

              <p className={`font-semibold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                We do NOT sell your data to anyone. Ever.
              </p>
            </section>

            {/* Cookies */}
            <section className={`p-6 rounded-xl border-2 ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-blue-50 border-blue-200'}`}>
              <h2 id="cookies-the-important-part" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                🍪 Cookies (The Important Part!)
              </h2>
              <p className="mb-4">
                Cookies are tiny files stored on your device. We use them for:
              </p>
              
              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Essential Cookies (Required)
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li><strong>Theme Preference:</strong> Remember if you chose dark or light mode</li>
                <li><strong>Account session:</strong> Supabase uses browser storage to keep you signed in.</li>
              </ul>

              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Analytics Cookies (Optional)
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li><strong>Google Analytics:</strong> Tells us which pages are popular, where people get stuck, etc.</li>
                <li>Analytics services can use browser identifiers to measure visits.</li>
              </ul>

              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Advertising cookies
              </h3>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li><strong>Ad Networks:</strong> Will show relevant ads (e.g., textbooks, study apps)</li>
                <li>Keeps the site free to use!</li>
                <li>Read how Google uses information from partner sites in its <a href="https://policies.google.com/technologies/partner-sites">privacy explanation</a>.</li>
              </ul>

              <p className={`mt-4 p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`}>
                <strong>Control Your Cookies:</strong> Your browser settings let you block third-party cookies and clear site data. Clearing site data can sign you out and reset your theme.
              </p>
            </section>

            {/* Data Security */}
            <section>
              <h2 id="security" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Security
              </h2>
              <p className="mb-4">
                We take security seriously:
              </p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>🔒 <strong>HTTPS encryption</strong> - All data sent to/from the site is encrypted</li>
                <li>🗄️ <strong>Secure database</strong> - Reviews stored in encrypted Supabase database</li>
                <li>🚫 <strong>Spam prevention</strong> - IP blocking to stop fake reviews</li>
              </ul>
              <p>
                <strong>Reality check:</strong> No website is 100% secure. We do our best, but can't guarantee perfect security.
              </p>
            </section>

            {/* Data Retention */}
            <section>
              <h2 id="how-long-we-keep-data" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                How Long We Keep Data
              </h2>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Reviews:</strong> Forever (they're public and help future students)</li>
                <li><strong>Verification Files:</strong> Deleted within 30 days after we verify you</li>
                <li><strong>Analytics:</strong> Google keeps data for 26 months, then auto-deletes</li>
                <li><strong>IP Logs:</strong> Kept for 90 days (spam/abuse prevention)</li>
              </ul>
            </section>

            {/* Your Rights */}
            <section>
              <h2 id="your-rights-gdpr-ccpa" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Your Rights (GDPR/CCPA)
              </h2>
              <p className="mb-4">
                Depending on where you live, you might have these rights:
              </p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li><strong>See Your Data:</strong> Ask us what data we have about you (spoiler: probably just a review or two)</li>
                <li><strong>Delete Your Data:</strong> Ask us to delete your reviews or email address</li>
                <li><strong>Opt Out of Cookies:</strong> Manage third-party cookies in your browser settings</li>
              </ul>
              <p className="mb-4">
                Email us at <a href="mailto:contact@ratemyunits.com" className="text-blue-600 hover:text-blue-700 underline">contact@ratemyunits.com</a> to exercise these rights. We'll respond within 48 hours.
              </p>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Note: We don't sell your data. We're a free student resource, not a data broker.
              </p>
            </section>

            {/* Ad Blocker Policy (Future) */}
            <section className={`p-6 rounded-xl border-2 ${theme === 'dark' ? 'bg-amber-950/30 border-amber-800' : 'bg-amber-50 border-amber-200'}`}>
              <h2 id="ad-blocker-policy-future" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                🚫 Ad Blocker Policy (Future)
              </h2>
              <p className="mb-4">
                <strong>When we add ads:</strong> We'll need to ask users to disable ad blockers. Here's why:
              </p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Ads keep the site <strong>completely free</strong> for students</li>
                <li>Browsing and guest reviews are free. Accounts support voting, Credits and private review history.</li>
                <li>Your browser settings can limit third-party cookies.</li>
              </ul>
              <p className={`font-semibold ${theme === 'dark' ? 'text-amber-300' : 'text-amber-700'}`}>
                We'll keep ads minimal and relevant (study materials, textbooks, student deals). No sketchy stuff.
              </p>
            </section>

            {/* Changes to Policy */}
            <section>
              <h2 id="policy-updates" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Policy Updates
              </h2>
              <p>
                We might update this policy occasionally (especially when we add ads). Check the "Last Updated" date at the top. Major changes will be announced on the homepage.
              </p>
            </section>

            {/* Contact */}
            <section>
              <h2 id="questions" className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Questions?
              </h2>
              <p className="mb-4">
                Email us about privacy stuff:
              </p>
              <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-900 border border-slate-800' : 'bg-white border border-gray-200'}`}>
                <p className="mb-2"><strong>Email:</strong> <a href="mailto:contact@ratemyunits.com" className="text-blue-600 hover:text-blue-700 underline">contact@ratemyunits.com</a></p>
                <p><strong>Response Time:</strong> Usually within 48 hours</p>
              </div>
            </section>

            {/* Bottom Line */}
            <section className={`p-6 rounded-xl border-2 ${theme === 'dark' ? 'bg-blue-950 border-blue-800' : 'bg-blue-50 border-blue-200'}`}>
              <h3 className={`text-xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                TL;DR
              </h3>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                We collect minimal data (reviews, cookies, analytics). Your account links you privately to the reviews you submit. We use cookies to remember preferences and use Google AdSense to keep the site free. We don't sell your data. Questions? Email us! 🎓
              </p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
