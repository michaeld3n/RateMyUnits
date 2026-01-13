'use client';

import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';

export default function Footer() {
  const { theme } = useTheme();

  return (
    <footer className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-100'} py-3 md:py-8 mt-auto border-t ${theme === 'dark' ? 'border-slate-800' : 'border-gray-200'}`}>
      <div className="max-w-7xl mx-auto px-3 md:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-6 mb-3 md:mb-6 text-center">
          <div className="col-span-2 md:col-span-1">
            <h4 className={`text-sm md:text-xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              RateMy<span className="text-blue-400">Units</span>
            </h4>
            <p className={`text-[10px] mb-1 hidden md:block ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Real Reviews by Real Students
            </p>
            <p className={`leading-relaxed mb-2 text-[10px] hidden md:block ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Plan your future education, with past student experience.
            </p>
            
            {/* Contact Us */}
            <div className="mt-1 md:mt-4">
              <h4 className={`text-xs md:text-lg font-bold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Contact Us
              </h4>
              <Link 
                href="/contact" 
                className={`inline-block hover:text-blue-400 transition-colors text-[10px] md:text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}
              >
                Get in touch →
              </Link>
            </div>
          </div>
          
          <div>
            <h4 className={`text-xs md:text-xl font-bold mb-1 md:mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Quick Links
            </h4>
            <ul className="space-y-0.5 md:space-y-2 text-[10px] md:text-base">
              <li>
                <Link href="/about" className={`hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  About
                </Link>
              </li>
              <li>
                <Link href="/universities" className={`hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Universities
                </Link>
              </li>
              <li>
                <Link href="/announcements" className={`hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Announcements
                </Link>
              </li>
              <li>
                <Link href="/statistics" className={`hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Statistics
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className={`text-xs md:text-xl font-bold mb-1 md:mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Resources
            </h4>
            <ul className="space-y-0.5 md:space-y-2 text-[10px] md:text-base">
              <li>
                <Link href="/work-with-us" className={`hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Work With Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className={`hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/about" className={`hover:text-blue-400 transition-colors ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  About Us
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className={`text-xs md:text-xl font-bold mb-1 md:mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Regions
            </h4>
            <Link 
              href="/regions" 
              className={`inline-block hover:text-blue-400 transition-colors text-[10px] md:text-base mb-2 md:mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}
            >
              View All Regions →
            </Link>
            
            <h4 className={`text-xs md:text-xl font-bold mb-1 md:mb-3 mt-2 md:mt-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Follow Us
            </h4>
            <div className="flex justify-center">
              <a
                href="https://www.instagram.com/ratemyunits"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1 md:gap-1.5 px-2 py-1 md:px-4 md:py-2 rounded-md md:rounded-lg transition-colors text-[10px] md:text-base ${
                  theme === 'dark' 
                    ? 'bg-slate-800 hover:bg-slate-700 text-gray-300' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                <svg className="w-3 h-3 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                <span className="font-semibold">Instagram</span>
              </a>
            </div>
          </div>
        </div>
        
        <div className={`border-t pt-2 md:pt-6 text-center ${theme === 'dark' ? 'border-slate-800' : 'border-gray-200'}`}>
          <div className={`flex flex-wrap justify-center gap-x-2 md:gap-x-4 gap-y-0.5 md:gap-y-1 mb-1.5 md:mb-3 text-[9px] md:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            <Link href="/privacy" className="hover:text-blue-400 transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms" className="hover:text-blue-400 transition-colors">
              Terms of Service
            </Link>
            <span>•</span>
            <Link href="/guidelines" className="hover:text-blue-400 transition-colors">
              Community Guidelines
            </Link>
            <span>•</span>
            <Link href="/contact" className="hover:text-blue-400 transition-colors">
              Contact
            </Link>
          </div>
          <p className={`text-[9px] md:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>&copy; 2026 RateMyUnits. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
