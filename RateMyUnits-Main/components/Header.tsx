'use client';

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';

export default function Header() {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { backgroundEnabled, toggleBackground } = useBackground();

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down & past 100px
        setIsVisible(false);
      } else {
        // Scrolling up
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Close settings dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setSettingsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header 
      className={`fixed top-0 left-0 right-0 ${theme === 'dark' ? 'bg-slate-900/80' : 'bg-white/80'} backdrop-blur-md ${theme === 'dark' ? 'text-white' : 'text-gray-900'} z-50 transition-all duration-300 ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      } border-b ${theme === 'dark' ? 'border-slate-700/50' : 'border-gray-200/50'} shadow-lg`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-3 md:py-4">
        {/* Desktop Layout */}
        <div className="hidden md:grid md:grid-cols-3 items-center">
          {/* Logo - Left side, positioned between left edge and center */}
          <div className="flex justify-center">
            <Link href="/" className="flex items-center">
              <span className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                RateMy<span className="text-blue-600">Units</span>
              </span>
            </Link>
          </div>
          
          {/* Navigation - Strictly Centered */}
          <nav className="flex items-center justify-center gap-1">
            <Link 
              href="/about" 
              className={`px-4 py-2 rounded-lg font-medium transition-all relative group ${
                pathname === '/about' 
                  ? theme === 'dark' ? 'text-white bg-slate-800' : 'text-gray-900 bg-gray-100'
                  : theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-slate-800/50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              About
              <span className={`absolute bottom-1 left-4 right-4 h-0.5 bg-blue-600 transition-all ${pathname === '/about' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
            </Link>
            <Link 
              href="/regions" 
              className={`px-4 py-2 rounded-lg font-medium transition-all relative group ${
                pathname === '/regions' || pathname?.startsWith('/region')
                  ? theme === 'dark' ? 'text-white bg-slate-800' : 'text-gray-900 bg-gray-100'
                  : theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-slate-800/50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Regions
              <span className={`absolute bottom-1 left-4 right-4 h-0.5 bg-blue-600 transition-all ${pathname === '/regions' || pathname?.startsWith('/region') ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
            </Link>
            <Link 
              href="/universities" 
              className={`px-4 py-2 rounded-lg font-medium transition-all relative group ${
                pathname === '/universities' || pathname?.startsWith('/university')
                  ? theme === 'dark' ? 'text-white bg-slate-800' : 'text-gray-900 bg-gray-100'
                  : theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-slate-800/50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Universities
              <span className={`absolute bottom-1 left-4 right-4 h-0.5 bg-blue-600 transition-all ${pathname === '/universities' || pathname?.startsWith('/university') ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
            </Link>
          </nav>

          {/* Right side - Contact + Settings */}
          <div className="flex justify-end items-center gap-3">
            <Link 
              href="/contact" 
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                pathname === '/contact' 
                  ? theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-gray-100 text-gray-900'
                  : theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-slate-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              Contact
            </Link>
            <div className="relative z-[99999]" ref={settingsRef}>
              <button
                onClick={() => setSettingsOpen(!settingsOpen)}
                className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors cursor-pointer`}
                aria-label="Settings"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>

              {/* Settings Dropdown */}
              {settingsOpen && (
                <div className={`absolute right-0 mt-2 w-64 rounded-xl shadow-2xl ${theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'} overflow-hidden z-[9999]`}>
                  <div className={`px-4 py-3 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}>
                    <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Settings</h3>
                  </div>
                  
                  <div className="p-2">
                    {/* Theme Toggle Button */}
                    <button
                      onClick={toggleTheme}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg ${theme === 'dark' ? 'hover:bg-slate-700' : 'hover:bg-gray-100'} transition-colors cursor-pointer`}
                    >
                      <div className="flex items-center gap-3">
                        {theme === 'dark' ? (
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" fillRule="evenodd" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                          </svg>
                        )}
                        <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                          Theme
                        </span>
                      </div>
                      <div className={`w-11 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-slate-600' : 'bg-blue-600'} relative`}>
                        <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-0' : 'translate-x-5'}`} />
                      </div>
                    </button>

                    {/* Background Toggle Button */}
                    <button
                      onClick={toggleBackground}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg ${theme === 'dark' ? 'hover:bg-slate-700' : 'hover:bg-gray-100'} transition-colors cursor-pointer`}
                    >
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                        </svg>
                        <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                          Backgrounds
                        </span>
                      </div>
                      <div className={`w-11 h-6 rounded-full transition-colors ${backgroundEnabled ? 'bg-blue-600' : theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'} relative`}>
                        <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${backgroundEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="flex md:hidden items-center justify-between">
          {/* Logo - Left */}
          <Link href="/" className="flex items-center">
            <span className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              RateMy<span className="text-blue-600">Units</span>
            </span>
          </Link>

          {/* Right side - Theme Toggle + Mobile Menu */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors cursor-pointer`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" fillRule="evenodd" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-gray-200 dark:border-slate-700">
            <div className="flex flex-col space-y-2">
              <Link href="/about" className={`px-3 py-2 rounded-md text-sm ${pathname === '/about' ? 'font-bold' : 'font-medium'} ${theme === 'dark' ? 'text-gray-300 hover:bg-slate-800 hover:text-white' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}`}>
                About
              </Link>
              <Link href="/regions" className={`px-3 py-2 rounded-md text-sm ${pathname === '/regions' || pathname?.startsWith('/region') ? 'font-bold' : 'font-medium'} ${theme === 'dark' ? 'text-gray-300 hover:bg-slate-800 hover:text-white' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}`}>
                Regions
              </Link>
              <Link href="/universities" className={`px-3 py-2 rounded-md text-sm ${pathname === '/universities' || pathname?.startsWith('/university') ? 'font-bold' : 'font-medium'} ${theme === 'dark' ? 'text-gray-300 hover:bg-slate-800 hover:text-white' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}`}>
                Universities
              </Link>
              <Link href="/contact" className={`px-3 py-2 rounded-md text-sm ${pathname === '/contact' ? 'font-bold' : 'font-medium'} ${theme === 'dark' ? 'text-red-400 hover:bg-slate-800 hover:text-red-300' : 'text-red-600 hover:bg-gray-100 hover:text-red-700'}`}>
                Contact
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
