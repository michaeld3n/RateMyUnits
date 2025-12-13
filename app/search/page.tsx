'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { Search, BookOpen, School, ArrowRight } from 'lucide-react';
import { usydUnits } from '@/lib/data/usyd-units';
import { unswUnits } from '@/lib/data/unsw-units';
import { uoaUnits } from '@/lib/data/uoa-units';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface University {
  name: string;
  slug: string;
  location: string;
  country: string;
  logo: string;
  shortName: string;
}

const universities: University[] = [
  {
    name: 'University of Sydney',
    slug: 'usyd',
    location: 'Sydney, NSW, Australia',
    country: 'Australia',
    logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg',
    shortName: 'USYD'
  },
  {
    name: 'University of Auckland',
    slug: 'uoa',
    location: 'Auckland, New Zealand',
    country: 'New Zealand',
    logo: 'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj',
    shortName: 'UoA'
  },
  {
    name: 'University of New South Wales',
    slug: 'unsw',
    location: 'Sydney, NSW, Australia',
    country: 'Australia',
    logo: 'https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj',
    shortName: 'UNSW'
  }
];

// Combine all units for searching
const allUnits = [
  ...usydUnits.map(u => ({ ...u, university: 'usyd', uniName: 'University of Sydney' })),
  ...unswUnits.map(u => ({ ...u, university: 'unsw', uniName: 'UNSW Sydney' })),
  ...uoaUnits.map(u => ({ ...u, university: 'uoa', uniName: 'University of Auckland' }))
];

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState(query);
  const [isSearching, setIsSearching] = useState(false);
  
  // Update local state when URL param changes
  useEffect(() => {
    setSearchTerm(query);
    setIsSearching(false);
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setIsSearching(true);
      router.push(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  // Filter results
  const filteredUniversities = query ? universities.filter(uni => 
    uni.name.toLowerCase().includes(query.toLowerCase()) || 
    uni.shortName.toLowerCase().includes(query.toLowerCase())
  ) : [];

  const filteredUnits = query ? allUnits.filter(unit => 
    unit.code.toLowerCase().includes(query.toLowerCase()) || 
    unit.name.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 20) : []; // Limit to 20 results for performance

  const getUniStyles = (uni: string, isDark: boolean) => {
    switch (uni) {
      case 'usyd': // Orange
        return {
          badge: isDark ? 'bg-orange-900/40 text-orange-300 border-orange-700/50' : 'bg-orange-50 text-orange-700 border-orange-200',
          code: isDark ? 'text-orange-400' : 'text-orange-600'
        };
      case 'unsw': // Yellow/Gold
        return {
          badge: isDark ? 'bg-yellow-900/40 text-yellow-300 border-yellow-700/50' : 'bg-yellow-50 text-yellow-700 border-yellow-200',
          code: isDark ? 'text-yellow-400' : 'text-yellow-600'
        };
      case 'uoa': // Blue
        return {
          badge: isDark ? 'bg-blue-900/40 text-blue-300 border-blue-700/50' : 'bg-blue-50 text-blue-700 border-blue-200',
          code: isDark ? 'text-blue-400' : 'text-blue-600'
        };
      default:
        return {
          badge: isDark ? 'bg-slate-800 text-gray-300 border-slate-700' : 'bg-gray-100 text-gray-600 border-gray-200',
          code: isDark ? 'text-emerald-400' : 'text-emerald-600'
        };
    }
  };

  return (
    <>
      <Header />
      <div className={`min-h-screen pt-24 pb-12 px-4 ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Search Results</h1>
          
          {/* Search Input */}
          <form onSubmit={handleSearch} className="mb-10 relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search units or universities..."
              className={`w-full px-6 py-4 pl-14 rounded-xl text-lg shadow-lg border ${
                theme === 'dark' 
                  ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-400 focus:border-blue-500' 
                  : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all`}
            />
            <Search className={`absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`} />
          </form>

          {/* Results */}
          {isSearching ? (
            <div className="space-y-8 animate-pulse">
              {/* Skeleton for Universities */}
              <div className="space-y-4">
                <div className={`h-6 w-48 rounded ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-200'}`}></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2].map(i => (
                    <div key={i} className={`h-24 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-200'}`}></div>
                  ))}
                </div>
              </div>
              {/* Skeleton for Units */}
              <div className="space-y-4">
                <div className={`h-6 w-32 rounded ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-200'}`}></div>
                <div className="space-y-3">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className={`h-28 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-200'}`}></div>
                  ))}
                </div>
              </div>
            </div>
          ) : query ? (
            <div className="space-y-10">
              {/* Universities Section */}
              {filteredUniversities.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <School className="w-5 h-5 text-blue-500" />
                    Universities ({filteredUniversities.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredUniversities.map(uni => (
                      <Link 
                        key={uni.slug} 
                        href={`/university/${uni.slug}`}
                        className="group block"
                      >
                        <div className={`h-full rounded-xl transition-all duration-300 hover:shadow-xl ${
                          theme === 'dark' 
                            ? 'bg-slate-800 border border-slate-700 hover:border-slate-600' 
                            : 'bg-white border border-gray-200 hover:border-gray-300 shadow-sm'
                        }`}>
                          
                          {/* University Logo Header */}
                          <div className={`p-6 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-gray-100'}`}>
                            <div className="flex items-center gap-4">
                              <img 
                                src={uni.logo} 
                                alt={`${uni.name} logo`}
                                className="h-16 w-16 object-contain rounded-lg bg-white p-1"
                              />
                              <div className="flex-1">
                                <h3 className={`text-lg font-bold mb-1 ${
                                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                                }`}>
                                  {uni.slug === 'unsw' ? 'University of NSW' : uni.name}
                                </h3>
                                <div className={`flex items-center gap-1.5 text-sm ${
                                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                                }`}>
                                  <span>📍</span>
                                  <span>{uni.location}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Footer */}
                          <div className={`px-6 py-4 flex items-center justify-between ${
                            theme === 'dark' ? 'bg-slate-800/50' : 'bg-gray-50'
                          } rounded-b-xl`}>
                            <span className={`text-sm font-medium ${
                              theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                            }`}>
                              View University
                            </span>
                            <ArrowRight className={`w-5 h-5 transition-transform group-hover:translate-x-1 ${
                              theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                            }`} />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Units Section */}
              {filteredUnits.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-emerald-500" />
                    Units ({filteredUnits.length})
                  </h2>
                  <div className="grid grid-cols-1 gap-3">
                    {filteredUnits.map(unit => {
                      const styles = getUniStyles(unit.university, theme === 'dark');
                      return (
                        <Link 
                          key={`${unit.university}-${unit.code}`} 
                          href={`/university/${unit.university}/unit/${unit.code.toLowerCase()}`}
                          className={`p-5 rounded-xl border transition-all hover:translate-x-1 ${
                            theme === 'dark' 
                              ? 'bg-slate-800 border-slate-700 hover:border-emerald-500/50' 
                              : 'bg-white border-gray-200 hover:border-emerald-500/50 shadow-sm'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <span className={`text-xs font-bold px-2.5 py-1 rounded-md border uppercase tracking-wide ${styles.badge}`}>
                                  {unit.uniName}
                                </span>
                              </div>
                              <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
                                <span className={`font-mono font-bold text-2xl ${styles.code}`}>
                                  {unit.code}
                                </span>
                                <h3 className={`font-medium text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                  {unit.name}
                                </h3>
                              </div>
                            </div>
                            <ArrowRight className={`w-6 h-6 ml-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  {filteredUnits.length === 20 && (
                    <p className={`text-center mt-4 text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                      Showing top 20 results. Try a more specific search.
                    </p>
                  )}
                </section>
              )}

              {/* No Results */}
              {filteredUniversities.length === 0 && filteredUnits.length === 0 && (
                <div className="text-center py-12">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                    theme === 'dark' ? 'bg-slate-800 text-gray-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    <Search className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">No results found</h3>
                  <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                    We couldn't find any universities or units matching "{query}".
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                Type above to search for universities or units.
              </p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-24 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div></div>}>
      <SearchContent />
    </Suspense>
  );
}
