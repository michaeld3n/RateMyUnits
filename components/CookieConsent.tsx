'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function CookieConsent() {
  const { theme } = useTheme();
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Check if user has already made a choice
  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      // Delay showing banner slightly for better UX
      setTimeout(() => setShowBanner(true), 1000);
    }
  }, []);

  // Disable scrolling and prevent header interaction when banner is shown
  useEffect(() => {
    if (showBanner) {
      document.body.style.overflow = 'hidden';
      document.body.style.pointerEvents = 'none';
    } else {
      document.body.style.overflow = '';
      document.body.style.pointerEvents = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.pointerEvents = '';
    };
  }, [showBanner]);

  const acceptAll = () => {
    localStorage.setItem('cookieConsent', 'all');
    setShowBanner(false);
    // Enable all analytics here (e.g., Google Analytics)
    console.log('All cookies accepted');
  };

  const rejectAll = () => {
    localStorage.setItem('cookieConsent', 'essential');
    setShowBanner(false);
    // Disable non-essential cookies
    console.log('Only essential cookies accepted');
  };

  const saveCustom = (analytics: boolean) => {
    const consent = {
      essential: true,
      analytics: analytics,
    };
    localStorage.setItem('cookieConsent', JSON.stringify(consent));
    setShowBanner(false);
    setShowSettings(false);
    console.log('Custom cookie preferences saved:', consent);
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Full-screen backdrop with blur */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-[9999] animate-in fade-in duration-300" />

      {/* Centered Modal */}
      <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 pointer-events-none">
        <div 
          className="pointer-events-auto w-full max-w-2xl animate-in zoom-in-95 fade-in duration-300"
          style={{ pointerEvents: 'auto' }}
        >
          <div
            className={`rounded-3xl shadow-2xl border-2 ${
              theme === 'dark'
                ? 'bg-slate-900 border-slate-700'
                : 'bg-white border-gray-200'
            }`}
          >
            {!showSettings ? (
              // Main Cookie Banner
              <div className="p-8 md:p-10">
                {/* Cookie Icon & Title */}
                <div className="text-center mb-6">
                  <div className="text-6xl mb-4 animate-bounce">🍪</div>
                  <h3
                    className={`text-3xl font-bold mb-3 ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Cookie Preferences
                  </h3>
                  <p
                    className={`text-base leading-relaxed max-w-xl mx-auto ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                    }`}
                  >
                    We use cookies to remember your preferences and improve your experience. 
                    Choose your cookie settings below.
                  </p>
                </div>

                {/* Cookie Types Quick Info */}
                <div className={`grid md:grid-cols-2 gap-4 mb-8 p-6 rounded-2xl ${
                  theme === 'dark' ? 'bg-slate-800/50' : 'bg-gray-50'
                }`}>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">✅</span>
                      <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        Essential Cookies
                      </h4>
                    </div>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Required for the site to work (theme, preferences)
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">📊</span>
                      <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        Analytics Cookies
                      </h4>
                    </div>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Help us improve the site (optional)
                    </p>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={acceptAll}
                    className="flex-1 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl cursor-pointer transform hover:scale-105"
                  >
                    Accept All 🎉
                  </button>
                  <button
                    onClick={rejectAll}
                    className={`flex-1 px-8 py-4 font-bold rounded-xl transition-all cursor-pointer transform hover:scale-105 ${
                      theme === 'dark'
                        ? 'bg-slate-800 hover:bg-slate-700 text-white border-2 border-slate-700 hover:border-slate-600'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-900 border-2 border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    Reject All
                  </button>
                </div>

                {/* Customize Button */}
                <button
                  onClick={() => setShowSettings(true)}
                  className={`w-full mt-3 px-8 py-3 font-semibold rounded-xl transition-all cursor-pointer ${
                    theme === 'dark'
                      ? 'text-gray-300 hover:text-white hover:bg-slate-800'
                      : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  Customize Settings ⚙️
                </button>

                {/* Privacy Link */}
                <p className={`text-xs text-center mt-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  <a href="/privacy" className="text-blue-600 hover:text-blue-700 underline cursor-pointer">
                    Privacy Policy
                  </a>
                  {' • '}
                  <a href="/terms" className="text-blue-600 hover:text-blue-700 underline cursor-pointer">
                    Terms of Service
                  </a>
                </p>
              </div>
            ) : (
              // Cookie Settings Panel
              <CookieSettings
                theme={theme}
                onSave={saveCustom}
                onBack={() => setShowSettings(false)}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// Cookie Settings Component
function CookieSettings({
  theme,
  onSave,
  onBack,
}: {
  theme: 'dark' | 'light';
  onSave: (analytics: boolean) => void;
  onBack: () => void;
}) {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  return (
    <div className="p-8 md:p-10">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-6">
        <h3
          className={`text-2xl font-bold ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}
        >
          ⚙️ Customize Cookies
        </h3>
        <button
          onClick={onBack}
          className={`px-4 py-2 rounded-lg font-medium transition-all cursor-pointer hover:scale-105 ${
            theme === 'dark'
              ? 'text-gray-300 hover:text-white hover:bg-slate-800'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          ← Back
        </button>
      </div>

      <div className="space-y-5 mb-8">
        {/* Essential Cookies */}
        <div
          className={`p-6 rounded-2xl border-2 ${
            theme === 'dark'
              ? 'bg-slate-800/50 border-slate-700'
              : 'bg-gray-50 border-gray-200'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">✅</span>
                <h4
                  className={`text-lg font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  Essential Cookies
                </h4>
                <span className="text-xs px-3 py-1 bg-green-500 text-white rounded-full font-bold shadow-sm">
                  ALWAYS ON
                </span>
              </div>
              <p
                className={`text-sm leading-relaxed ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                }`}
              >
                Required for the website to function. These enable core features like remembering your theme preference (dark/light mode), cookie consent choices, and basic navigation. Cannot be disabled.
              </p>
            </div>
          </div>
        </div>

        {/* Analytics Cookies */}
        <div
          className={`p-6 rounded-2xl border-2 transition-all cursor-pointer ${
            theme === 'dark'
              ? 'bg-slate-800/50 border-slate-700 hover:border-blue-600'
              : 'bg-gray-50 border-gray-200 hover:border-blue-400'
          }`}
          onClick={() => setAnalyticsEnabled(!analyticsEnabled)}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">📊</span>
                <h4
                  className={`text-lg font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  Analytics Cookies
                </h4>
              </div>
              <p
                className={`text-sm leading-relaxed ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                }`}
              >
                Help us understand how visitors use our website by collecting anonymized information about page views and navigation patterns. This helps us improve the site for everyone!
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer ml-4 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={analyticsEnabled}
                onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600 cursor-pointer"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <button
          onClick={() => onSave(analyticsEnabled)}
          className="flex-1 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl cursor-pointer transform hover:scale-105"
        >
          💾 Save My Preferences
        </button>
        <button
          onClick={() => {
            setAnalyticsEnabled(true);
            onSave(true);
          }}
          className={`flex-1 px-8 py-4 font-bold rounded-xl transition-all cursor-pointer transform hover:scale-105 ${
            theme === 'dark'
              ? 'bg-slate-800 hover:bg-slate-700 text-white border-2 border-slate-700 hover:border-slate-600'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-900 border-2 border-gray-300 hover:border-gray-400'
          }`}
        >
          ✅ Accept All
        </button>
      </div>

      {/* Additional Info */}
      <p
        className={`text-xs text-center ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
        }`}
      >
        For more information:{' '}
        <a href="/privacy" className="text-blue-600 hover:text-blue-700 underline cursor-pointer">
          Privacy Policy
        </a>
        {' • '}
        <a href="/terms" className="text-blue-600 hover:text-blue-700 underline cursor-pointer">
          Terms of Service
        </a>
      </p>
    </div>
  );
}
