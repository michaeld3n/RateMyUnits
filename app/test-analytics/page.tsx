'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useTheme } from '@/contexts/ThemeContext';

export default function TestAnalytics() {
  const { theme } = useTheme();
  const [gaStatus, setGaStatus] = useState<string>('Checking...');
  const [gtagExists, setGtagExists] = useState<boolean>(false);
  const [measurementId, setMeasurementId] = useState<string>('');

  useEffect(() => {
    // Wait for GA to load
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        // Check if gtag function exists
        const gtagLoaded = typeof window.gtag === 'function';
        setGtagExists(gtagLoaded);

        // Get measurement ID from env
        const envId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'Not configured';
        setMeasurementId(envId);

        if (gtagLoaded) {
          setGaStatus('✅ Google Analytics is loaded and working!');
          // Send a test event
          window.gtag('event', 'test_page_view', {
            page_title: 'Analytics Test Page',
            page_location: window.location.href,
          });
        } else {
          setGaStatus('❌ Google Analytics script not loaded. Check ad blockers or browser settings.');
        }
      }
    }, 2000); // Wait 2 seconds for GA to load
  }, []);

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
      <Header />
      <main className="pt-32 pb-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className={`text-4xl font-bold mb-8 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Google Analytics Test
          </h1>

          <div className={`p-6 rounded-xl mb-6 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white shadow-lg'}`}>
            <h2 className={`text-2xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Status
            </h2>
            <p className={`text-lg mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              {gaStatus}
            </p>
            
            <div className={`p-4 rounded-lg ${gtagExists ? 'bg-green-100' : 'bg-red-100'} mb-4`}>
              <p className="font-mono text-sm">
                gtag function: {gtagExists ? '✅ Exists' : '❌ Not Found'}
              </p>
            </div>

            <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-100'}`}>
              <p className="font-mono text-sm">
                Measurement ID: <strong>{measurementId}</strong>
              </p>
            </div>
          </div>

          <div className={`p-6 rounded-xl mb-6 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white shadow-lg'}`}>
            <h2 className={`text-2xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Instructions
            </h2>
            <ol className={`list-decimal list-inside space-y-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              <li>If you see "✅ Google Analytics is loaded and working!" above, GA is tracking you right now</li>
              <li>Go to Google Analytics → Reports → Real-time → Overview</li>
              <li>You should see this visit in the Real-Time report within 1-2 minutes</li>
              <li>Look for "Users in the last 30 minutes" - it should show at least 1 user</li>
              <li>If you see "❌ Script not loaded", disable ad blockers and refresh</li>
            </ol>
          </div>

          <div className={`p-6 rounded-xl mb-6 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white shadow-lg'}`}>
            <h2 className={`text-2xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Common Issues
            </h2>
            <ul className={`list-disc list-inside space-y-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              <li><strong>Ad Blockers:</strong> uBlock Origin, AdBlock Plus block Google Analytics</li>
              <li><strong>Browser Privacy:</strong> Brave, Firefox Enhanced Tracking blocks GA</li>
              <li><strong>Wrong Property:</strong> Make sure you're viewing the correct GA property</li>
              <li><strong>Real-Time Delay:</strong> Can take 1-5 minutes to show up</li>
              <li><strong>Localhost:</strong> GA only tracks production site, not localhost</li>
            </ul>
          </div>

          <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-white shadow-lg'}`}>
            <h2 className={`text-2xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Browser Console Test
            </h2>
            <p className={`mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Open browser console (F12) and paste:
            </p>
            <pre className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-900 text-green-400' : 'bg-gray-100 text-gray-900'} overflow-x-auto`}>
{`// Check if GA loaded
console.log('GA loaded:', typeof window.gtag === 'function');

// Send test event
if (window.gtag) {
  window.gtag('event', 'manual_test', {
    test_param: 'hello from console'
  });
  console.log('✅ Test event sent!');
}`}
            </pre>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
