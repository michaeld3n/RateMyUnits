'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminDashboard() {
  const { theme } = useTheme();
  const router = useRouter();
  
  // Load admin password from environment
  const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'ADMINPAGE';

  // State declarations
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  // University sync state (MUST be declared before any conditional returns)
  const [universities, setUniversities] = useState<any[]>([]);
  const [selectedUniversity, setSelectedUniversity] = useState<string>('all');
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [totalUnits, setTotalUnits] = useState<number>(0);
  const [totalReviews, setTotalReviews] = useState<number>(0);
  const [pendingReviews, setPendingReviews] = useState<number>(0);

  // Check if already authenticated from session storage
  useEffect(() => {
    const auth = sessionStorage.getItem('admin_authenticated');
    if (auth === 'true') {
      setIsAuthenticated(true);
      // Fetch immediately on load if already authenticated
      setTimeout(() => {
        console.log('🔐 Already authenticated, fetching universities...');
        fetchUniversities();
      }, 100);
    }
  }, []);

  // Fetch universities when authentication state changes
  useEffect(() => {
    if (isAuthenticated) {
      console.log('� Authenticated state changed, fetching universities...');
      fetchUniversities();
    }
  }, [isAuthenticated]);

  // Fetch universities with sync status
  const fetchUniversities = async () => {
    try {
      console.log('📊 Fetching university status...');
      setLoading(true);
      
      // Add cache-busting timestamp to ensure fresh data
      const response = await fetch(`/api/admin/sync-units?t=${Date.now()}`);
      const data = await response.json();
      
      console.log('📦 Received university data:', data);
      
      if (data.universities) {
        setUniversities(data.universities);
        console.log('✅ Universities updated:', data.universities.length, 'universities');
        
        // Calculate total units from all universities
        const total = data.universities.reduce((sum: number, u: any) => sum + (u.unitsInDB || 0), 0);
        setTotalUnits(total);
        console.log('📊 Total units in database:', total);
      }
      
      // Fetch review counts
      await fetchReviewCounts();
    } catch (error) {
      console.error('❌ Failed to fetch universities:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch review counts from Supabase
  const fetchReviewCounts = async () => {
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        console.warn('⚠️ Supabase credentials not configured');
        return;
      }

      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(supabaseUrl, supabaseKey);

      // Get total reviews count
      const { count: totalCount, error: totalError } = await supabase
        .from('reviews')
        .select('*', { count: 'exact', head: true });

      if (!totalError && totalCount !== null) {
        setTotalReviews(totalCount);
        console.log('📊 Total reviews:', totalCount);
      }

      // Get pending reviews count
      const { count: pendingCount, error: pendingError } = await supabase
        .from('reviews')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      if (!pendingError && pendingCount !== null) {
        setPendingReviews(pendingCount);
        console.log('⏳ Pending reviews:', pendingCount);
      }
    } catch (error) {
      console.error('❌ Failed to fetch review counts:', error);
    }
  };

  const handleSyncUnits = async () => {
    setSyncLoading(true);
    setSyncError(null);
    setSyncResult(null);

    try {
      console.log('🔄 Starting sync from dashboard...');
      console.log('📊 Selected university:', selectedUniversity);

      const university = selectedUniversity === 'all' ? '' : selectedUniversity;
      const url = university 
        ? `/api/admin/sync-units?university=${university}`
        : '/api/admin/sync-units';

      console.log('🌐 Calling URL:', url);

      const response = await fetch(url, { method: 'POST' });
      console.log('📡 Response status:', response.status, response.statusText);
      
      const data = await response.json();
      console.log('📦 Response data:', data);

      if (!response.ok) {
        console.error('❌ Sync failed with status:', response.status);
        console.error('❌ Error data:', data);
        
        // Show detailed error message
        const errorMsg = data.error || data.details || data.message || 'Failed to sync units';
        const errorDetails = data.stack ? `\n\nDetails:\n${data.stack}` : '';
        
        throw new Error(errorMsg + errorDetails);
      }

      console.log('✅ Sync successful!', data);
      setSyncResult(data);
      
      // Refresh university status after a short delay to let DB settle
      setTimeout(() => {
        console.log('🔄 Refreshing university status...');
        fetchUniversities();
      }, 1000);
    } catch (error: any) {
      console.error('❌ Sync error caught:', error);
      setSyncError(error.message);
    } finally {
      setSyncLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError('');

    try {
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (data.success) {
        setIsAuthenticated(true);
        sessionStorage.setItem('admin_authenticated', 'true');
        setPassword('');
      } else {
        setAuthError(data.message || 'Incorrect password. Please try again.');
        setPassword('');
      }
    } catch (error) {
      setAuthError('Authentication failed. Please try again.');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
        <Header />
        <main className="pt-32 pb-16">
          <div className="max-w-md mx-auto px-8">
            <div className={`p-8 rounded-xl shadow-2xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
              <h1 className={`text-3xl font-bold mb-6 text-center ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                🔒 Admin Access
              </h1>
              <p className={`text-center mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                This area is password protected
              </p>
              
              <form onSubmit={handleLogin}>
                <div className="mb-4">
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      theme === 'dark'
                        ? 'bg-slate-700 border-slate-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    autoFocus
                  />
                </div>
                
                {authError && (
                  <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500">
                    <p className="text-red-500 text-sm">{authError}</p>
                  </div>
                )}
                
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full px-6 py-3 rounded-lg font-semibold transition-colors ${
                    loading
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {loading ? 'Authenticating...' : 'Access Admin Panel'}
                </button>
              </form>
              
              <p className={`text-xs text-center mt-6 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                Authorized personnel only
              </p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Admin tools/pages
  const adminTools = [
    {
      title: '🔄 Sync Units',
      description: 'Sync units from TypeScript files to Supabase database',
      href: '/admin/sync-units',
      icon: '📦',
      color: 'blue',
      status: 'active'
    },
    {
      title: '📊 Traffic Analytics',
      description: 'View site traffic, visitors, and page views (Google Analytics)',
      href: 'https://analytics.google.com',
      icon: '📈',
      color: 'purple',
      status: 'external',
      externalLinks: [
        { name: 'Google Analytics Dashboard', url: 'https://analytics.google.com', available: true },
      ]
    },
    {
      title: '💬 Review Moderation',
      description: 'Approve, reject, or delete student reviews',
      href: '/admin/reviews',
      icon: '✅',
      color: 'green',
      status: 'coming-soon'
    },
    {
      title: '🎓 Manage Universities',
      description: 'Add, edit, or remove universities from the database',
      href: '/admin/universities',
      icon: '🏫',
      color: 'orange',
      status: 'coming-soon'
    },
    {
      title: '📚 Manage Units',
      description: 'Edit unit information, view statistics',
      href: '/admin/units',
      icon: '📖',
      color: 'indigo',
      status: 'coming-soon'
    },
    {
      title: '👥 User Management',
      description: 'View user activity, ban users, manage permissions',
      href: '/admin/users',
      icon: '👤',
      color: 'pink',
      status: 'coming-soon'
    },
    {
      title: '⚙️ Site Settings',
      description: 'Configure site-wide settings and preferences',
      href: '/admin/settings',
      icon: '🔧',
      color: 'gray',
      status: 'coming-soon'
    },
    {
      title: '📄 Database Viewer',
      description: 'View and query database directly (Supabase)',
      icon: '🗄️',
      color: 'teal',
      status: 'external',
      externalLinks: [
        { name: 'Supabase Dashboard', url: 'https://supabase.com/dashboard', available: true },
      ]
    },
  ];

  const getColorClasses = (color: string) => {
    const colors: { [key: string]: { bg: string; text: string; border: string } } = {
      blue: { 
        bg: theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50', 
        text: theme === 'dark' ? 'text-blue-300' : 'text-blue-700',
        border: theme === 'dark' ? 'border-blue-700' : 'border-blue-200'
      },
      purple: { 
        bg: theme === 'dark' ? 'bg-purple-900/20' : 'bg-purple-50', 
        text: theme === 'dark' ? 'text-purple-300' : 'text-purple-700',
        border: theme === 'dark' ? 'border-purple-700' : 'border-purple-200'
      },
      green: { 
        bg: theme === 'dark' ? 'bg-green-900/20' : 'bg-green-50', 
        text: theme === 'dark' ? 'text-green-300' : 'text-green-700',
        border: theme === 'dark' ? 'border-green-700' : 'border-green-200'
      },
      orange: { 
        bg: theme === 'dark' ? 'bg-orange-900/20' : 'bg-orange-50', 
        text: theme === 'dark' ? 'text-orange-300' : 'text-orange-700',
        border: theme === 'dark' ? 'border-orange-700' : 'border-orange-200'
      },
      indigo: { 
        bg: theme === 'dark' ? 'bg-indigo-900/20' : 'bg-indigo-50', 
        text: theme === 'dark' ? 'text-indigo-300' : 'text-indigo-700',
        border: theme === 'dark' ? 'border-indigo-700' : 'border-indigo-200'
      },
      pink: { 
        bg: theme === 'dark' ? 'bg-pink-900/20' : 'bg-pink-50', 
        text: theme === 'dark' ? 'text-pink-300' : 'text-pink-700',
        border: theme === 'dark' ? 'border-pink-700' : 'border-pink-200'
      },
      gray: { 
        bg: theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50', 
        text: theme === 'dark' ? 'text-gray-300' : 'text-gray-700',
        border: theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
      },
      teal: { 
        bg: theme === 'dark' ? 'bg-teal-900/20' : 'bg-teal-50', 
        text: theme === 'dark' ? 'text-teal-300' : 'text-teal-700',
        border: theme === 'dark' ? 'border-teal-700' : 'border-teal-200'
      },
    };
    return colors[color] || colors.gray;
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
      <Header />
      <main className="pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                🎛️ Admin Dashboard
              </h1>
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Manage your RateMyUnits platform
              </p>
            </div>
            <button
              onClick={() => {
                setIsAuthenticated(false);
                sessionStorage.removeItem('admin_authenticated');
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              🚪 Logout
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className={`p-6 rounded-xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Total Reviews
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {loading ? '...' : totalReviews}
                  </p>
                </div>
                <div className="text-4xl">💬</div>
              </div>
            </div>

            <div className={`p-6 rounded-xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Pending Reviews
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {loading ? '...' : pendingReviews}
                  </p>
                </div>
                <div className="text-4xl">⏳</div>
              </div>
            </div>

            <div className={`p-6 rounded-xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Total Units
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {loading ? '...' : totalUnits || 0}
                  </p>
                </div>
                <div className="text-4xl">📚</div>
              </div>
              <button
                onClick={fetchUniversities}
                disabled={loading}
                className={`mt-3 w-full text-xs px-3 py-2 rounded-md transition-colors ${
                  loading 
                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                    : theme === 'dark'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {loading ? '🔄 Loading...' : '🔄 Refresh Count'}
              </button>
            </div>
          </div>

          <div className="space-y-8">
            {/* Duplicate Checker Section */}
            <div className={`rounded-xl shadow-lg p-8 border ${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                🔍 Duplicate Unit Checker
              </h2>
              
              <p className={`text-sm mb-6 leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Check for duplicate unit codes in your data files. Duplicates will fail to sync due to UNIQUE constraint.
              </p>            <button
                onClick={async () => {
                  try {
                    setLoading(true);
                    const response = await fetch('/api/admin/check-duplicates');
                    const data = await response.json();
                    
                    if (data.duplicates && Object.keys(data.duplicates).length > 0) {
                      // Show duplicates in a modal or alert
                      let message = '⚠️ DUPLICATE UNIT CODES FOUND:\n\n';
                      
                      Object.entries(data.duplicates).forEach(([uni, codes]: [string, any]) => {
                        if (codes.length > 0) {
                          message += `${uni.toUpperCase()}:\n`;
                          codes.forEach((code: string) => {
                            message += `  - ${code}\n`;
                          });
                          message += '\n';
                        }
                      });
                      
                      message += '\nThese units appear multiple times in your data files.\n';
                      message += 'Fix them in lib/data/*-units.ts files.';
                      
                      alert(message);
                    } else {
                      alert('✅ No duplicates found! All unit codes are unique.');
                    }
                  } catch (error: any) {
                    alert('❌ Error checking duplicates: ' + error.message);
                  } finally {
                    setLoading(false);
                  }
                }}
                disabled={loading}
                className={`w-full py-4 px-8 rounded-lg font-medium transition-all ${
                  loading
                    ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                    : 'bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 text-white shadow-lg hover:shadow-xl'
                }`}
              >
                {loading ? 'Checking...' : '🔍 Check for Duplicates'}
              </button>

              <div className={`mt-6 p-5 rounded-lg border ${theme === 'dark' ? 'bg-yellow-900/20 border-yellow-700/50' : 'bg-yellow-50 border-yellow-200'}`}>
                <div className="flex items-start gap-3">
                  <span className="text-2xl flex-shrink-0">💡</span>
                  <div>
                    <p className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-yellow-100' : 'text-yellow-900'}`}>
                      Why duplicates matter:
                    </p>
                    <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-yellow-200' : 'text-yellow-800'}`}>
                      The database has a UNIQUE constraint on (university_id, code). 
                      If your data files have duplicate codes (e.g., two COMP1511 entries for USYD), 
                      only the first one will insert, and the rest will fail silently.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Sync Section */}
            <div className={`rounded-xl shadow-lg p-8 border ${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                🔄 Quick Sync Units
              </h2>
              
              {/* Status Summary */}
              <div className={`mb-6 p-5 rounded-lg border ${theme === 'dark' ? 'bg-blue-900/20 border-blue-700/50' : 'bg-blue-50 border-blue-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    Units Status
                  </span>
                  <button
                    onClick={fetchUniversities}
                    disabled={loading}
                    className="text-xs px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Loading...' : '🔄 Refresh Status'}
                  </button>
                </div>
                
                {universities.length > 0 ? (
                  <div className="space-y-2">
                    {universities.map((uni: any) => (
                      <div key={uni.slug} className="flex items-center justify-between text-sm">
                        <span className={theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}>{uni.name}</span>
                        <div className="flex items-center gap-2">
                          <span className={`font-mono ${uni.synced ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                            {uni.unitsInDB || 0}/{uni.unitsInFiles || 0}
                          </span>
                          {uni.synced ? (
                            <span className="text-green-600 dark:text-green-400">✓</span>
                          ) : (
                            <span className="text-orange-600 dark:text-orange-400">⚠</span>
                          )}
                        </div>
                      </div>
                    ))}
                    <div className={`pt-2 mt-2 flex justify-between font-semibold border-t ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'}`}>
                      <span className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>Total Units</span>
                      <span className={`font-mono ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {universities.reduce((sum: number, u: any) => sum + (u.unitsInDB || 0), 0)}/
                        {universities.reduce((sum: number, u: any) => sum + (u.unitsInFiles || 0), 0)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {loading ? 'Loading universities...' : 'No universities found. Run schema.sql first.'}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {/* University Selector */}
                <div className="md:col-span-2">
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Select University
                  </label>
                  <select
                    value={selectedUniversity}
                    onChange={(e) => setSelectedUniversity(e.target.value)}
                    disabled={syncLoading}
                    className={`w-full px-4 py-3 rounded-lg border text-base ${
                      theme === 'dark'
                        ? 'bg-slate-700 border-slate-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    } disabled:opacity-50`}
                  >
                    <option value="all">🌍 All Universities</option>
                    {universities.map((uni) => (
                      <option key={uni.slug} value={uni.slug}>
                        {uni.name} ({uni.unitsInFiles} units in files, {uni.unitsInDatabase} in database)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sync Button */}
                <div className="flex items-end">
                  <button
                    onClick={handleSyncUnits}
                    disabled={syncLoading}
                    className={`w-full px-6 py-3 rounded-lg font-semibold transition-colors ${
                      syncLoading
                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {syncLoading 
                      ? '⏳ Syncing...' 
                      : selectedUniversity === 'all' 
                        ? '🚀 Sync All Universities' 
                        : `🚀 Sync ${selectedUniversity.toUpperCase()}`
                  }
                  </button>
                </div>
              </div>

              {/* Sync Results */}
              {syncResult && (
                <div className={`mt-4 p-4 rounded-lg ${
                  theme === 'dark' ? 'bg-green-900/20 border border-green-600' : 'bg-green-50 border border-green-300'
                }`}>
                  <p className={`font-bold mb-2 ${theme === 'dark' ? 'text-green-300' : 'text-green-800'}`}>
                    ✅ {syncResult.message}
                  </p>
                  <div className={`text-sm space-y-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>
                    <p>Units processed: {syncResult.unitsProcessed}</p>
                    <p>Units inserted/updated: {syncResult.unitsInserted}</p>
                    {syncResult.summary && syncResult.summary.length > 0 && (
                      <div className="mt-2">
                        <p className="font-semibold">Summary:</p>
                        {syncResult.summary.map((item: any) => (
                          <p key={item.university}>
                            {item.university}: {item.units} units
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Sync Errors */}
              {syncError && (
                <div className={`mt-4 p-4 rounded-lg ${
                  theme === 'dark' ? 'bg-red-900/20 border border-red-600' : 'bg-red-50 border border-red-300'
                }`}>
                  <p className={`font-bold ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>
                    ❌ {syncError}
                  </p>
                </div>
              )}
            </div>

            {/* Admin Tools Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {adminTools.map((tool) => (
                <div
                  key={tool.title}
                  className={`p-6 rounded-xl shadow-lg border transition-all ${
                    theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
                  } ${tool.status === 'active' ? 'hover:shadow-xl hover:scale-105' : ''}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-4xl">{tool.icon}</div>
                    {tool.status === 'active' && (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-500 text-white">
                        Active
                      </span>
                    )}
                    {tool.status === 'coming-soon' && (
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        theme === 'dark' ? 'bg-yellow-900/50 text-yellow-300' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        Coming Soon
                      </span>
                    )}
                    {tool.status === 'external' && (
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        theme === 'dark' ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-800'
                      }`}>
                        External
                      </span>
                    )}
                  </div>

                  <h3 className={`text-xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {tool.title}
                  </h3>
                  <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {tool.description}
                  </p>

                  {tool.status === 'active' && tool.href && (
                    <Link
                      href={tool.href}
                      className={`block w-full text-center px-4 py-2 rounded-lg font-medium transition-colors ${
                        theme === 'dark'
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      Open Tool
                    </Link>
                  )}

                  {tool.status === 'external' && tool.externalLinks && (
                    <div className="space-y-2">
                      {tool.externalLinks.map((link) => (
                        <a
                          key={link.name}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`block w-full text-center px-4 py-2 rounded-lg font-medium transition-colors ${
                            link.available
                              ? theme === 'dark'
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                              : theme === 'dark'
                                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          {link.name} {link.available && '↗'}
                        </a>
                      ))}
                    </div>
                  )}

                  {tool.status === 'coming-soon' && (
                    <button
                      disabled
                      className={`w-full px-4 py-2 rounded-lg font-medium cursor-not-allowed ${
                        theme === 'dark'
                          ? 'bg-gray-700 text-gray-500'
                          : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      Coming Soon
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Quick Links */}
            <div className={`mt-8 p-6 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
              <h2 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                📌 Quick Links
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-3 rounded-lg text-center transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-700 hover:bg-slate-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                  }`}
                >
                  🗄️ Supabase
                </a>
                <a
                  href="https://app.netlify.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-3 rounded-lg text-center transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-700 hover:bg-slate-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                  }`}
                >
                  🌐 Netlify
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-3 rounded-lg text-center transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-700 hover:bg-slate-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                  }`}
                >
                  🐙 GitHub
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
