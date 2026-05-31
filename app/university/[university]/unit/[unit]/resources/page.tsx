'use client';

import { useEffect, useState, useRef } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { getUnitBySlugSync } from '@/lib/units-data';
import { supabase } from '@/lib/supabase';

const universities: Record<string, { name: string; logo: string }> = {
  usyd: {
    name: 'University of Sydney',
    logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg',
  },
  uoa: {
    name: 'University of Auckland',
    logo: 'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj',
  },
  unsw: {
    name: 'University of New South Wales',
    logo: 'https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj',
  },
  uwa: {
    name: 'University of Western Australia',
    logo: 'https://coursera-university-assets.s3.amazonaws.com/fa/e5fc20724e11e5bf36bff635f1f3bb/UWA-Full-Ver-CMYK3.png',
  },
};

interface Resource {
  id: string;
  unit_code: string;
  university_slug: string;
  title: string;
  description: string | null;
  resource_type: 'google_drive' | 'text' | 'file';
  content: string | null;
  file_name: string | null;
  file_url: string | null;
  submitter_name: string;
  like_count: number;
  dislike_count: number;
  resource_category?: string;
  created_at: string;
}

// Convert various Google Drive / Docs share links to embeddable preview URLs
function getGoogleDriveEmbedUrl(url: string): string | null {
  try {
    // drive.google.com/file/d/{ID}/view (or /edit, /sharing, etc.)
    const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#\s]+)/);
    if (fileMatch) return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;

    // drive.google.com/open?id={ID}
    const openMatch = url.match(/drive\.google\.com\/open\?.*?id=([^&\s]+)/);
    if (openMatch) return `https://drive.google.com/file/d/${openMatch[1]}/preview`;

    // drive.google.com/uc?id={ID}
    const ucMatch = url.match(/drive\.google\.com\/uc\?.*?id=([^&\s]+)/);
    if (ucMatch) return `https://drive.google.com/file/d/${ucMatch[1]}/preview`;

    // drive.google.com/drive/folders/{ID}
    const folderMatch = url.match(/drive\.google\.com\/drive\/folders\/([^/?#\s]+)/);
    if (folderMatch)
      return `https://drive.google.com/embeddedfolderview?id=${folderMatch[1]}#list`;

    // docs.google.com/document/d/{ID}/...
    const docMatch = url.match(/docs\.google\.com\/document\/d\/([^/?#\s]+)/);
    if (docMatch) return `https://docs.google.com/document/d/${docMatch[1]}/preview`;

    // docs.google.com/spreadsheets/d/{ID}/...
    const sheetsMatch = url.match(/docs\.google\.com\/spreadsheets\/d\/([^/?#\s]+)/);
    if (sheetsMatch)
      return `https://docs.google.com/spreadsheets/d/${sheetsMatch[1]}/preview`;

    // docs.google.com/presentation/d/{ID}/...
    const slidesMatch = url.match(/docs\.google\.com\/presentation\/d\/([^/?#\s]+)/);
    if (slidesMatch)
      return `https://docs.google.com/presentation/d/${slidesMatch[1]}/embed?start=false&loop=false&delayms=3000`;

    return null;
  } catch {
    return null;
  }
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

const categoryLabels: Record<string, string> = {
  assignments: '📝 Assignments',
  exams: '📄 Exams',
  quizzes: '🎯 Quizzes',
  practicals: '🔬 Practicals',
  general_notes: '📚 General Notes',
};

// ─── Resource Card ────────────────────────────────────────────────────────────
function ResourceCard({
  resource,
  theme,
  universitySlug,
  unitSlug,
}: {
  resource: Resource;
  theme: string;
  universitySlug: string;
  unitSlug: string;
}) {
  const [likeCount, setLikeCount] = useState(resource.like_count || 0);
  const [dislikeCount, setDislikeCount] = useState(resource.dislike_count || 0);
  const [userVote, setUserVote] = useState<'like' | 'dislike' | null>(null);
  const pendingVoteRef = useRef<{ resourceId: string; voteType: 'like' | 'dislike' } | null>(null);

  useEffect(() => {
    const flush = () => {
      if (pendingVoteRef.current) {
        navigator.sendBeacon(
          '/api/resources/vote',
          JSON.stringify(pendingVoteRef.current)
        );
      }
    };
    window.addEventListener('beforeunload', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      flush();
    };
  }, []);

  const handleVote = (voteType: 'like' | 'dislike') => {
    if (userVote === voteType) {
      // deselect
      if (voteType === 'like') setLikeCount(prev => Math.max(resource.like_count, prev - 1));
      else setDislikeCount(prev => Math.max(resource.dislike_count, prev - 1));
      setUserVote(null);
      pendingVoteRef.current = null;
      return;
    }
    if (userVote && userVote !== voteType) {
      // switch
      if (userVote === 'like') setLikeCount(prev => Math.max(resource.like_count, prev - 1));
      else setDislikeCount(prev => Math.max(resource.dislike_count, prev - 1));
    }
    if (voteType === 'like') setLikeCount(prev => prev + 1);
    else setDislikeCount(prev => prev + 1);
    setUserVote(voteType);
    pendingVoteRef.current = { resourceId: resource.id, voteType };
  };

  const typeMeta = {
    google_drive: {
      label: '🔗 Google Drive',
      color:
        theme === 'dark'
          ? 'bg-blue-900/60 text-blue-200'
          : 'bg-blue-100 text-blue-800',
    },
    text: {
      label: '📝 Text',
      color:
        theme === 'dark'
          ? 'bg-purple-900/60 text-purple-200'
          : 'bg-purple-100 text-purple-800',
    },
    file: {
      label: '📎 File',
      color:
        theme === 'dark'
          ? 'bg-orange-900/60 text-orange-200'
          : 'bg-orange-100 text-orange-800',
    },
  }[resource.resource_type];

  return (
    <div
      className={`rounded-xl border p-3 md:p-5 mb-3 ${
        theme === 'dark'
          ? 'bg-slate-900 border-slate-700'
          : 'bg-white border-gray-200'
      }`}
    >
      {/* Header row */}
      <div className="flex items-start gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <h3
            className={`font-semibold text-sm md:text-base leading-snug mb-1 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}
          >
            {resource.title}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {resource.resource_type !== 'file' && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeMeta.color}`}>
                {typeMeta.label}
              </span>
            )}
            {resource.resource_category && categoryLabels[resource.resource_category] && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                theme === 'dark' ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'
              }`}>
                {categoryLabels[resource.resource_category]}
              </span>
            )}
            <span
              className={`text-xs ${
                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
              }`}
            >
              Uploaded by {resource.submitter_name} · {formatDate(resource.created_at)}
            </span>
          </div>
        </div>
        {(resource.resource_type === 'text' || resource.resource_type === 'file') && (
          <Link
            href={`/university/${universitySlug}/unit/${unitSlug}/resources/${resource.id}`}
            className={`shrink-0 px-8 py-3.5 rounded-xl text-lg font-semibold transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'bg-slate-700 text-gray-200 hover:bg-slate-600'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'
            }`}
          >
            View Resource →
          </Link>
        )}
      </div>

      {/* Optional description */}
      {resource.description && (
        <p
          className={`text-xs md:text-sm mb-2.5 leading-relaxed ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}
        >
          {resource.description}
        </p>
      )}

      {/* ── Google Drive: always-visible rough preview ── */}
      {resource.resource_type === 'google_drive' && resource.content && (() => {
        const embedUrl = getGoogleDriveEmbedUrl(resource.content);
        return (
          <div className="mb-3">
            {embedUrl ? (
              <div className={`rounded-lg overflow-hidden border ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}>
                <div className={`px-3 py-1.5 flex items-center justify-between text-xs ${theme === 'dark' ? 'bg-slate-800 text-gray-400' : 'bg-gray-50 text-gray-500'}`}>
                  <span>📄 Preview</span>
                  <a
                    href={resource.content}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`font-medium underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}
                  >
                    Open in Google Drive ↗
                  </a>
                </div>
                <iframe
                  src={embedUrl}
                  title={resource.title}
                  allow="autoplay"
                  className="w-full"
                  style={{ height: '260px' }}
                  loading="lazy"
                />
              </div>
            ) : (
              <a
                href={resource.content}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 text-sm font-medium underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}
              >
                Open in Google Drive ↗
              </a>
            )}
          </div>
        );
      })()}

      {/* ── File: PDF preview ── */}
      {resource.resource_type === 'file' && resource.file_url &&
        (resource.file_url.toLowerCase().endsWith('.pdf') || resource.file_name?.toLowerCase().endsWith('.pdf')) && (
        <div
          className={`rounded-lg overflow-hidden border mb-3 ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}
          style={{ width: '670px', maxWidth: '100%', height: '300px' }}
        >
          <iframe
            src={`${resource.file_url}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
            className="border-0 pointer-events-none"
            style={{ height: '1072px', width: '357%', transformOrigin: 'top left', transform: 'scale(0.28)' }}
            title="PDF Preview"
            loading="lazy"
          />
        </div>
      )}

      {/* Like / Dislike */}
      <div
        className={`flex items-center gap-2 pt-2 border-t ${
          theme === 'dark' ? 'border-slate-700' : 'border-gray-200'
        }`}
      >
        <button
          onClick={() => handleVote('like')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            userVote === 'like'
              ? 'bg-green-600 text-white'
              : theme === 'dark'
              ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          <span>👍</span>
          <span>{likeCount}</span>
          <span>Helpful</span>
        </button>
        <button
          onClick={() => handleVote('dislike')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            userVote === 'dislike'
              ? 'bg-red-600 text-white'
              : theme === 'dark'
              ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          <span>👎</span>
          <span>{dislikeCount}</span>
          <span>Not Helpful</span>
        </button>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ResourcesPage() {
  const params = useParams();
  const { theme } = useTheme();
  const universitySlug = params.university as string;
  const unitSlug = params.unit as string;

  const unit = getUnitBySlugSync(universitySlug, unitSlug);
  const university = universities[universitySlug];

  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortField, setSortField] = useState<'likes' | 'date'>('likes');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [visibleCount, setVisibleCount] = useState(5);

  useEffect(() => {
    async function fetchResources() {
      if (!unit || !supabase) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('resources')
          .select('*')
          .eq('unit_code', unit.code)
          .eq('university_slug', universitySlug)
          .eq('is_approved', true);
        if (!error && data) setResources(data as Resource[]);
      } catch (e) {
        console.error('Error fetching resources:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchResources();
  }, [unit, universitySlug]);

  const filtered = filterCategory === 'all'
    ? resources
    : resources.filter(r => r.resource_category === filterCategory);

  const sorted = [...filtered].sort((a, b) => {
    const diff = sortField === 'likes'
      ? (b.like_count || 0) - (a.like_count || 0)
      : new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    return sortDir === 'desc' ? diff : -diff;
  });

  if (!unit || !university) {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        <Header />
        <main className="pt-28 pb-16">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h1 className={`text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Unit Not Found
            </h1>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const unitCode = unit.displayCode ?? unit.code;

  return (
    <div className={`min-h-screen relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
      <Header />

      <main className="pt-16 md:pt-24 pb-6 md:pb-16 relative z-10">
        <div className="max-w-7xl mx-auto px-2 md:px-6">

          {/* Breadcrumb */}
          <div className="mb-2 md:mb-6 flex items-center justify-center flex-wrap gap-x-1 gap-y-0.5 md:gap-x-2 text-[11px] md:text-sm text-center">
            <Link
              href="/universities"
              className={`hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}
            >
              Universities
            </Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link
              href={`/university/${universitySlug}`}
              className={`hover:underline max-w-[120px] sm:max-w-none truncate ${
                theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
              }`}
            >
              {university.name}
            </Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link
              href={`/university/${universitySlug}/unit/${unitSlug}`}
              className={`hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}
            >
              {unitCode}
            </Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>Resources</span>
          </div>

          {/* Unit header card */}
          <div
            className={`${
              theme === 'dark' ? 'bg-slate-900' : 'bg-white'
            } rounded-xl md:rounded-3xl shadow-2xl p-3 md:p-8 mb-3 md:mb-6`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-1.5 md:gap-3 mb-1 md:mb-2">
                  <h1
                    className={`text-lg md:text-3xl font-bold ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {unitCode}
                  </h1>
                  <span
                    className={`px-1.5 md:px-3 py-0.5 md:py-1 rounded-full text-xs font-semibold ${
                      theme === 'dark'
                        ? 'bg-blue-900 text-blue-200'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {unit.faculty}
                  </span>
                </div>
                <h2
                  className={`text-xs md:text-xl font-semibold leading-tight ${
                    theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                  }`}
                >
                  {unit.name}
                </h2>
                <p
                  className={`text-xs mt-0.5 md:mt-1 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  {university.name}
                </p>
              </div>
              <Link href={`/university/${universitySlug}`}>
                <img
                  src={university.logo}
                  alt={university.name}
                  className="w-10 h-10 md:w-20 md:h-20 object-cover rounded-md md:rounded-lg ml-1.5 md:ml-4 cursor-pointer hover:opacity-80 transition-opacity"
                />
              </Link>
            </div>
          </div>

          {/* Filter + Sort */}
          <div className={`rounded-xl md:rounded-2xl p-3 md:p-5 mb-3 md:mb-5 flex flex-wrap items-end gap-3 ${
            theme === 'dark' ? 'bg-slate-900 border border-slate-800' : 'bg-white border border-gray-200 shadow-sm'
          }`}>
            {/* Category dropdown */}
            <div className="w-[200px] shrink-0">
              <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${
                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
              }`}>Category</label>
              <div className="relative">
                <select
                  value={filterCategory}
                  onChange={e => { setFilterCategory(e.target.value); setVisibleCount(5); }}
                  className={`w-full appearance-none rounded-lg px-3 py-2 pr-8 text-sm font-medium outline-none cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-slate-800 border border-slate-700 text-gray-200'
                      : 'bg-gray-50 border border-gray-200 text-gray-700'
                  }`}
                >
                  <option value="all">🗂️ All Categories</option>
                  <option value="assignments">📝 Assignments</option>
                  <option value="exams">📄 Exams</option>
                  <option value="quizzes">🎯 Quizzes</option>
                  <option value="practicals">🔬 Practicals</option>
                  <option value="general_notes">📚 General Notes</option>
                </select>
                <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Sort field dropdown */}
            <div className="w-[150px] shrink-0">
              <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${
                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
              }`}>Sort by</label>
              <div className="relative">
                <select
                  value={sortField}
                  onChange={e => { setSortField(e.target.value as 'likes' | 'date'); setVisibleCount(5); }}
                  className={`w-full appearance-none rounded-lg px-3 py-2 pr-8 text-sm font-medium outline-none cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-slate-800 border border-slate-700 text-gray-200'
                      : 'bg-gray-50 border border-gray-200 text-gray-700'
                  }`}
                >
                  <option value="likes">👍 Likes</option>
                  <option value="date">🕐 Date</option>
                </select>
                <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Asc/Desc dropdown */}
            <div className="w-[140px] shrink-0">
              <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${
                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
              }`}>Order</label>
              <div className="relative">
                <select
                  value={sortDir}
                  onChange={e => { setSortDir(e.target.value as 'desc' | 'asc'); setVisibleCount(5); }}
                  className={`w-full appearance-none rounded-lg px-3 py-2 pr-8 text-sm font-medium outline-none cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-slate-800 border border-slate-700 text-gray-200'
                      : 'bg-gray-50 border border-gray-200 text-gray-700'
                  }`}
                >
                  <option value="desc">↓ Descending</option>
                  <option value="asc">↑ Ascending</option>
                </select>
                <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Resource list */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`rounded-xl p-4 animate-pulse ${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'
                  }`}
                >
                  <div
                    className={`h-4 w-56 rounded mb-2 ${
                      theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'
                    }`}
                  />
                  <div
                    className={`h-3 w-36 rounded ${
                      theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'
                    }`}
                  />
                </div>
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className={`rounded-xl md:rounded-2xl p-8 md:p-12 text-center ${
              theme === 'dark' ? 'bg-slate-900' : 'bg-white'
            } shadow`}>
              <div className="text-4xl md:text-5xl mb-3">
                {filterCategory !== 'all' ? '🔍' : '📚'}
              </div>
              <h3 className={`text-base md:text-xl font-semibold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-800'
              }`}>
                {filterCategory !== 'all'
                  ? `No ${filterCategory.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())} resources yet`
                  : 'No resources yet'}
              </h3>
              <p className={`text-sm mb-4 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {filterCategory !== 'all'
                  ? 'Try a different category, or be the first to submit one!'
                  : `Be the first to share a resource for ${unitCode}!`}
              </p>
              {filterCategory !== 'all' && (
                <button
                  onClick={() => { setFilterCategory('all'); setVisibleCount(5); }}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    theme === 'dark' ? 'bg-slate-700 text-gray-200 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Show all resources
                </button>
              )}
            </div>
          ) : (
            <div>
              <p
                className={`text-xs mb-3 ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                }`}
              >
                {sorted.length} resource{sorted.length !== 1 ? 's' : ''}
              </p>
              {sorted.slice(0, visibleCount).map(resource => (
                <ResourceCard key={resource.id} resource={resource} theme={theme} universitySlug={universitySlug} unitSlug={unitSlug} />
              ))}
              {sorted.length > visibleCount && (
                <button
                  onClick={() => setVisibleCount(v => v + 5)}
                  className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer mt-2 ${
                    theme === 'dark'
                      ? 'bg-slate-800 text-gray-300 hover:bg-slate-700 border border-slate-700'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  Show more ({sorted.length - visibleCount} remaining)
                </button>
              )}
            </div>
          )}

          {/* Submit CTA */}
          <div className={`mt-4 md:mt-6 p-4 md:p-6 rounded-xl md:rounded-2xl text-center ${
            theme === 'dark' ? 'bg-slate-900 border border-slate-800' : 'bg-white border border-gray-200 shadow-sm'
          }`}>
            <div className="text-2xl md:text-3xl mb-2">📤</div>
            <p className={`text-sm md:text-base font-semibold mb-1 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Have a resource to share?</p>
            <p className={`text-xs mb-3 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>Help your fellow students by contributing to {unitCode}</p>
            <Link
              href={`/university/${universitySlug}/unit/${unitSlug}/resources/submit`}
              className="inline-flex items-center gap-2 px-5 md:px-8 py-2.5 md:py-3 rounded-xl text-sm md:text-base font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-lg text-white transition-all"
            >
              Submit a Resource
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
