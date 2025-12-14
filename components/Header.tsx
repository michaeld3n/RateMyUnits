'use client';

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { Search } from 'lucide-react';

export default function Header() {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  // const [settingsOpen, setSettingsOpen] = useState(false); // Removed
  // const settingsRef = useRef<HTMLDivElement>(null); // Removed
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  // const { backgroundEnabled, toggleBackground } = useBackground(); // Removed usage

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

  // Close mobile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      // Don't close if clicking the menu button or the menu itself
      if (
        mobileMenuRef.current && 
        !mobileMenuRef.current.contains(target) &&
        menuButtonRef.current &&
        !menuButtonRef.current.contains(target)
      ) {
        setMobileMenuOpen(false);
      }
    }
    if (mobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileMenuOpen]);

  // Close settings dropdown when clicking outside - REMOVED
  /*
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setSettingsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  */

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 ${theme === 'dark' ? 'bg-slate-900/80' : 'bg-white/80'} backdrop-blur-md ${theme === 'dark' ? 'text-white' : 'text-gray-900'} z-50 transition-all duration-300 ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      } border-b ${theme === 'dark' ? 'border-slate-700/50' : 'border-gray-200/50'} shadow-lg`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-2 md:py-3">
        {/* Desktop Layout */}
        <div className="hidden md:flex items-center justify-between">
          {/* Left Side: Logo + Navigation */}
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link href="/" className="flex items-center">
              <span className={`text-xl md:text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                RateMy<span className="text-blue-600">Units</span>
              </span>
            </Link>
            
            {/* Navigation */}
            <nav className="flex items-center gap-1">
              <Link 
                href="/about" 
                className={`px-4 py-2 rounded-lg font-medium transition-all relative group ${
                  pathname === '/about' 
                    ? theme === 'dark' ? 'text-white bg-slate-800' : 'text-gray-900 bg-gray-100'
                    : theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-slate-800/50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                About Us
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
              <Link
                href="/work-with-us"
                className={`px-4 py-2 rounded-lg font-medium transition-all relative group ${
                  pathname === '/work-with-us'
                    ? theme === 'dark' ? 'text-white bg-slate-800' : 'text-gray-900 bg-gray-100'
                    : theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-slate-800/50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Work With Us
                <span className={`absolute bottom-1 left-4 right-4 h-0.5 bg-blue-600 transition-all ${pathname === '/work-with-us' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
              </Link>
            </nav>
          </div>

          {/* Search Bar */}
          <div className="hidden lg:flex flex-1 max-w-md mx-4">
            <form onSubmit={handleSearch} className="w-full relative">
              <input
                type="text"
                placeholder="Search units or universities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full px-4 py-2 pl-10 rounded-full border ${
                  theme === 'dark' 
                    ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-400 focus:border-blue-500' 
                    : 'bg-gray-100 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                } focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all`}
              />
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`} />
            </form>
          </div>

          {/* Right side - Contact + Theme Toggle */}
          <div className="flex items-center gap-3">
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
            
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors cursor-pointer`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" fillRule="evenodd" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="flex md:hidden items-center justify-between">
          {/* Logo - Left */}
          <Link href="/" className="flex items-center">
            <span className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              RateMy<span className="text-blue-600">Units</span>
            </span>
          </Link>

          {/* Right side - Theme Toggle + Mobile Menu */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors cursor-pointer`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" fillRule="evenodd" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              ref={menuButtonRef}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div ref={mobileMenuRef} className="md:hidden mt-2 md:mt-3 pt-2 md:pt-3 border-t border-gray-200 dark:border-slate-700">
            <div className="mb-3 md:mb-4 px-1">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Search units or universities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full px-3 md:px-4 py-1.5 md:py-2 pl-9 md:pl-10 rounded-lg border text-sm ${
                    theme === 'dark' 
                      ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-400' 
                      : 'bg-gray-100 border-gray-200 text-gray-900 placeholder-gray-500'
                  } focus:outline-none focus:border-blue-500`}
                />
                <Search className={`absolute left-2.5 md:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 md:w-4 md:h-4 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`} />
              </form>
            </div>
            <div className="flex flex-col space-y-1 md:space-y-2">
              <Link 
                href="/about" 
                onClick={() => setMobileMenuOpen(false)}
                className={`px-2.5 md:px-3 py-1.5 md:py-2 rounded-md text-xs md:text-sm ${pathname === '/about' ? 'font-bold' : 'font-medium'} ${theme === 'dark' ? 'text-gray-300 hover:bg-slate-800 hover:text-white' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}`}
              >
                About Us
              </Link>
              <Link 
                href="/regions" 
                onClick={() => setMobileMenuOpen(false)}
                className={`px-2.5 md:px-3 py-1.5 md:py-2 rounded-md text-xs md:text-sm ${pathname === '/regions' || pathname?.startsWith('/region') ? 'font-bold' : 'font-medium'} ${theme === 'dark' ? 'text-gray-300 hover:bg-slate-800 hover:text-white' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}`}
              >
                Regions
              </Link>
              <Link 
                href="/universities" 
                onClick={() => setMobileMenuOpen(false)}
                className={`px-2.5 md:px-3 py-1.5 md:py-2 rounded-md text-xs md:text-sm ${pathname === '/universities' || pathname?.startsWith('/university') ? 'font-bold' : 'font-medium'} ${theme === 'dark' ? 'text-gray-300 hover:bg-slate-800 hover:text-white' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}`}
              >
                Universities
              </Link>
              <Link 
                href="/work-with-us" 
                onClick={() => setMobileMenuOpen(false)}
                className={`px-2.5 md:px-3 py-1.5 md:py-2 rounded-md text-xs md:text-sm ${pathname === '/work-with-us' ? 'font-bold' : 'font-medium'} ${theme === 'dark' ? 'text-gray-300 hover:bg-slate-800 hover:text-white' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}`}
              >
                Work With Us
              </Link>
              <Link 
                href="/contact" 
                onClick={() => setMobileMenuOpen(false)}
                className={`px-2.5 md:px-3 py-1.5 md:py-2 rounded-md text-xs md:text-sm ${pathname === '/contact' ? 'font-bold' : 'font-medium'} ${theme === 'dark' ? 'text-red-400 hover:bg-slate-800 hover:text-red-300' : 'text-red-600 hover:bg-gray-100 hover:text-red-700'}`}
              >
                Contact
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
