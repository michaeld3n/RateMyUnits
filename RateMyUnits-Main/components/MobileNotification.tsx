'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function MobileNotification() {
  const { theme } = useTheme();
  const [show, setShow] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if device is mobile
    const checkMobile = () => {
      const mobile = window.innerWidth < 768; // Tailwind's md breakpoint
      setIsMobile(mobile);
      
      if (mobile) {
        // Check if user has already seen the notification
        const hasSeenNotification = localStorage.getItem('mobile_notification_seen');
        if (!hasSeenNotification) {
          setShow(true);
        }
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('mobile_notification_seen', 'true');
    setShow(false);
  };

  if (!show || !isMobile) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className={`max-w-md w-full rounded-2xl shadow-2xl p-8 ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700' 
          : 'bg-gradient-to-br from-white to-blue-50 border border-blue-100'
      }`}>
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
            theme === 'dark' 
              ? 'bg-blue-500/20 text-blue-400' 
              : 'bg-blue-500/10 text-blue-600'
          }`}>
            <svg 
              className="w-10 h-10" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
              />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h2 className={`text-2xl font-bold text-center mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          📱 Mobile Notice
        </h2>

        {/* Message */}
        <div className={`text-center mb-6 space-y-3 ${
          theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
        }`}>
          <p className="text-lg font-medium">
            RateMyUnits is optimized for desktop use
          </p>
          <p className="text-sm">
            For the best experience, we recommend using a laptop or desktop computer. 
            Mobile optimizations are coming in future updates!
          </p>
          <p className="text-sm font-semibold">
            You can still use the site, but some features may not display perfectly on mobile.
          </p>
        </div>

        {/* Button */}
        <button
          onClick={handleDismiss}
          className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white shadow-lg shadow-blue-500/30'
              : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg shadow-blue-500/30'
          } active:scale-95`}
        >
          Got it, Continue
        </button>

        {/* Footer note */}
        <p className={`text-xs text-center mt-4 ${
          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
        }`}>
          This message won't show again
        </p>
      </div>
    </div>
  );
}
