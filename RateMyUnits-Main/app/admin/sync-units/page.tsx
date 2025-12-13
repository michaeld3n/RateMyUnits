'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useTheme } from '@/contexts/ThemeContext';

export default function AdminSyncPage() {
  const { theme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<any>(null);
  const [syncResult, setSyncResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedUniversity, setSelectedUniversity] = useState<string>('all');
  
  // Password protection
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Check if already authenticated from session storage
  useEffect(() => {
    const auth = sessionStorage.getItem('admin_authenticated');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError('');

    try {
      // Call server-side API to validate password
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

  const checkStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/sync-units');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      setStatus(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check status');
      console.error('Status check error:', err);
    } finally {
      setLoading(false);
    }
  };

  const syncUnits = async (universitySlug?: string) => {
    setLoading(true);
    setError(null);
    setSyncResult(null);
    try {
      const url = universitySlug 
        ? `/api/admin/sync-units?university=${universitySlug}`
        : '/api/admin/sync-units';
      
      const response = await fetch(url, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      setSyncResult(data);
      // Refresh status after sync
      await checkStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync units');
      console.error('Sync error:', err);
    } finally {
      setLoading(false);
    }
  };

  const syncAllUnits = () => syncUnits();
  const syncSelectedUniversity = () => {
    if (selectedUniversity !== 'all') {
      syncUnits(selectedUniversity);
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

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
      <Header />
      <main className="pt-32 pb-16">
        <div className="max-w-4xl mx-auto px-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className={`text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              🔄 Admin: Sync Units to Supabase
            </h1>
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

          <div className={`p-6 rounded-xl mb-6 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
            <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              What does this do?
            </h2>
            <ul className={`space-y-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              <li>✅ Reads all units from <code>lib/data/*-units.ts</code> files</li>
              <li>✅ Syncs them to your Supabase <code>units</code> table</li>
              <li>✅ Safe to run multiple times (won&apos;t create duplicates)</li>
              <li>✅ Updates existing units if they changed</li>
            </ul>
          </div>

          {/* Status Section */}
          <div className={`p-6 rounded-xl mb-6 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Current Status
              </h2>
              <button
                onClick={checkStatus}
                disabled={loading}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  loading
                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {loading ? 'Checking...' : 'Check Status'}
              </button>
            </div>

            {status && (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg ${
                  status.needsSync 
                    ? theme === 'dark' ? 'bg-orange-900/20 border border-orange-600' : 'bg-orange-50 border border-orange-300'
                    : theme === 'dark' ? 'bg-green-900/20 border border-green-600' : 'bg-green-50 border border-green-300'
                }`}>
                  <p className={`font-bold ${
                    status.needsSync 
                      ? theme === 'dark' ? 'text-orange-300' : 'text-orange-800'
                      : theme === 'dark' ? 'text-green-300' : 'text-green-800'
                  }`}>
                    {status.message}
                  </p>
                </div>

                <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-100'}`}>
                  <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    <strong>Units in TypeScript files:</strong> {status.unitsInFiles}
                  </p>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    <strong>Units in Supabase:</strong> {status.unitsInDatabase}
                  </p>
                </div>

                {status.universities && status.universities.length > 0 && (
                  <div>
                    <h3 className={`text-lg font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      Breakdown by University:
                    </h3>
                    <div className="space-y-2">
                      {status.universities.map((uni: any) => (
                        <div 
                          key={uni.slug}
                          className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-100'}`}
                        >
                          <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {uni.name} ({uni.slug.toUpperCase()})
                          </p>
                          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            In files: {uni.unitsInFiles} | In database: {uni.unitsInDatabase}
                            {uni.unitsInFiles !== uni.unitsInDatabase && (
                              <span className="ml-2 text-orange-500 font-bold">
                                ⚠️ Needs sync
                              </span>
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sync Button */}
          <div className={`p-6 rounded-xl mb-6 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
            <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Select University to Sync
            </h2>
            
            {/* University Selector */}
            <div className="mb-4">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Choose which university to sync:
              </label>
              <select
                value={selectedUniversity}
                onChange={(e) => setSelectedUniversity(e.target.value)}
                disabled={loading}
                className={`w-full px-4 py-3 rounded-lg border text-lg font-medium ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } disabled:opacity-50`}
              >
                <option value="all">🌍 All Universities</option>
                {status?.universities && status.universities.map((uni: any) => (
                  <option key={uni.slug} value={uni.slug}>
                    {uni.name} ({uni.unitsInFiles} units)
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={selectedUniversity === 'all' ? syncAllUnits : syncSelectedUniversity}
              disabled={loading}
              className={`w-full px-6 py-4 rounded-lg font-bold text-lg transition-all ${
                loading
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-xl'
              }`}
            >
              {loading 
                ? '⏳ Syncing...' 
                : selectedUniversity === 'all' 
                  ? '🚀 Sync All Universities' 
                  : `🚀 Sync ${selectedUniversity.toUpperCase()} Units`
              }
            </button>

            {syncResult && (
              <div className={`mt-4 p-4 rounded-lg ${
                theme === 'dark' ? 'bg-green-900/20 border border-green-600' : 'bg-green-50 border border-green-300'
              }`}>
                <p className={`font-bold mb-2 ${theme === 'dark' ? 'text-green-300' : 'text-green-800'}`}>
                  ✅ {syncResult.message}
                </p>
                <div className={`text-sm space-y-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>
                  <p>Units in files: {syncResult.totalUnitsInFiles}</p>
                  <p>Units in database: {syncResult.totalUnitsInDatabase}</p>
                  <p>Units processed: {syncResult.unitsProcessed}</p>
                  
                  {syncResult.summary && syncResult.summary.length > 0 && (
                    <div className="mt-3">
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

            {error && (
              <div className={`mt-4 p-4 rounded-lg ${
                theme === 'dark' ? 'bg-red-900/20 border border-red-600' : 'bg-red-50 border border-red-300'
              }`}>
                <p className={`font-bold ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>
                  ❌ {error}
                </p>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
            <h2 className={`text-xl font-bold mb-3 ${theme === 'dark' ? 'text-blue-300' : 'text-blue-900'}`}>
              📝 When to use this:
            </h2>
            <ul className={`space-y-2 ${theme === 'dark' ? 'text-blue-200' : 'text-blue-800'}`}>
              <li>1️⃣ <strong>First time setup</strong> - Run this after deploying schema.sql</li>
              <li>2️⃣ <strong>After adding new units</strong> - Added units to .ts files? Run this!</li>
              <li>3️⃣ <strong>After updating unit info</strong> - Changed unit names/details? Run this!</li>
              <li>4️⃣ <strong>Database reset</strong> - Reset Supabase? Run this to restore units!</li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
