'use client';

import { useEffect, useState, useRef } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { getUnitBySlugSync } from '@/lib/units-data';
import { supabase } from '@/lib/supabase';

const universities: Record<string, { name: string }> = {
  usyd: { name: 'University of Sydney' },
  uoa: { name: 'University of Auckland' },
  unsw: { name: 'University of New South Wales' },
  uwa: { name: 'University of Western Australia' },
};

const categoryLabels: Record<string, string> = {
  assignments: '📝 Assignments',
  exams: '📄 Exams',
  quizzes: '🎯 Quizzes',
  practicals: '🔬 Practicals',
  general_notes: '📚 General Notes',
};

const categoryLabelsPlain: Record<string, string> = {
  assignments: 'Assignments',
  exams: 'Exams',
  quizzes: 'Quizzes',
  practicals: 'Practicals',
  general_notes: 'General Notes',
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

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ResourceDetailPage() {
  const params = useParams();
  const { theme } = useTheme();

  const universitySlug = params.university as string;
  const unitSlug = params.unit as string;
  const resourceId = params.id as string;

  const unit = getUnitBySlugSync(universitySlug, unitSlug);
  const university = universities[universitySlug];

  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [dislikeCount, setDislikeCount] = useState(0);
  const [userVote, setUserVote] = useState<'like' | 'dislike' | null>(null);
  const pendingVoteRef = useRef<{ resourceId: string; voteType: 'like' | 'dislike' } | null>(null);

  useEffect(() => {
    const flush = () => {
      if (pendingVoteRef.current) {
        navigator.sendBeacon('/api/resources/vote', JSON.stringify(pendingVoteRef.current));
      }
    };
    window.addEventListener('beforeunload', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      flush();
    };
  }, []);

  useEffect(() => {
    async function fetchResource() {
      if (!supabase) { setLoading(false); return; }
      try {
        const { data, error } = await supabase
          .from('resources')
          .select('*')
          .eq('id', resourceId)
          .eq('is_approved', true)
          .single();
        if (error || !data) { setNotFound(true); }
        else {
          setResource(data as Resource);
          setLikeCount(data.like_count || 0);
          setDislikeCount(data.dislike_count || 0);
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    fetchResource();
  }, [resourceId]);

  const handleVote = (voteType: 'like' | 'dislike') => {
    if (!resource) return;
    if (userVote === voteType) {
      if (voteType === 'like') setLikeCount(prev => Math.max(resource.like_count, prev - 1));
      else setDislikeCount(prev => Math.max(resource.dislike_count, prev - 1));
      setUserVote(null);
      pendingVoteRef.current = null;
      return;
    }
    if (userVote && userVote !== voteType) {
      if (userVote === 'like') setLikeCount(prev => Math.max(resource.like_count, prev - 1));
      else setDislikeCount(prev => Math.max(resource.dislike_count, prev - 1));
    }
    if (voteType === 'like') setLikeCount(prev => prev + 1);
    else setDislikeCount(prev => prev + 1);
    setUserVote(voteType);
    pendingVoteRef.current = { resourceId: resource.id, voteType };
  };

  const isDark = theme === 'dark';
  const bg = isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50';
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200';

  // ── Loading ──
  if (loading) {
    return (
      <div className={`min-h-screen ${bg}`}>
        <Header />
        <main className="pt-28 pb-16">
          <div className="max-w-3xl mx-auto px-4 md:px-6 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className={`rounded-xl p-6 animate-pulse ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
                <div className={`h-4 rounded w-1/3 mb-3 ${isDark ? 'bg-slate-700' : 'bg-gray-200'}`} />
                <div className={`h-3 rounded w-2/3 ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`} />
              </div>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── Not found ──
  if (notFound || !resource) {
    return (
      <div className={`min-h-screen ${bg}`}>
        <Header />
        <main className="pt-28 pb-16">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h1 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Resource not found</h1>
            <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>This resource may have been removed or is pending approval.</p>
            <Link
              href={`/university/${universitySlug}/unit/${unitSlug}/resources`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            >
              ← Back to Resources
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const typeMeta = {
    google_drive: { label: '🔗 Google Drive', color: isDark ? 'bg-blue-900/60 text-blue-200' : 'bg-blue-100 text-blue-800' },
    text:         { label: '📝 Text',         color: isDark ? 'bg-purple-900/60 text-purple-200' : 'bg-purple-100 text-purple-800' },
    file:         { label: '📎 File',         color: isDark ? 'bg-orange-900/60 text-orange-200' : 'bg-orange-100 text-orange-800' },
  }[resource.resource_type];

  const unitDisplayName = unit ? `${unit.displayCode ?? unit.code}: ${unit.name}` : unitSlug;
  const unitCode = unit?.displayCode ?? unit?.code ?? unitSlug;
  const universityName = university?.name ?? universitySlug;

  return (
    <div className={`min-h-screen ${bg}`}>
      <Header />
      <main className="pt-16 md:pt-24 pb-6 md:pb-16">
        <div className="max-w-6xl mx-auto px-2 md:px-6">
          {/* Breadcrumb */}
          <div className="mb-2 md:mb-6 flex items-center justify-center flex-wrap gap-x-1 gap-y-0.5 md:gap-x-2 text-[11px] md:text-sm text-center">
            <Link
              href="/universities"
              className={`hover:underline ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
            >
              Universities
            </Link>
            <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link
              href={`/university/${universitySlug}`}
              className={`hover:underline max-w-[120px] sm:max-w-none truncate ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
            >
              {universityName}
            </Link>
            <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link
              href={`/university/${universitySlug}/unit/${unitSlug}`}
              className={`hover:underline ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
            >
              {unitCode}
            </Link>
            <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link
              href={`/university/${universitySlug}/unit/${unitSlug}/resources`}
              className={`hover:underline ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
            >
              Resources
            </Link>
            {resource.resource_category && categoryLabelsPlain[resource.resource_category] && (
              <>
                <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>/</span>
                <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                  {categoryLabelsPlain[resource.resource_category]}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 md:px-6">

          {/* Card */}
          <div className={`rounded-2xl border p-5 md:p-7 ${cardBg} shadow-sm`}>
            {/* Title + badges */}
            <div className="mb-4">
              <h1 className={`text-xl md:text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {resource.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                {resource.resource_type !== 'file' && (
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${typeMeta.color}`}>
                    {typeMeta.label}
                  </span>
                )}
                {resource.resource_category && categoryLabels[resource.resource_category] && (
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${isDark ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                    {categoryLabels[resource.resource_category]}
                  </span>
                )}
                <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  Uploaded by {resource.submitter_name} · {formatDate(resource.created_at)}
                </span>
              </div>
            </div>

            {/* Description */}
            {resource.description && (
              <p className={`text-sm mb-5 leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {resource.description}
              </p>
            )}

            {/* ── Text content ── */}
            {resource.resource_type === 'text' && resource.content && (
              <div className={`rounded-xl p-4 mb-5 text-sm leading-relaxed whitespace-pre-wrap ${isDark ? 'bg-slate-800 text-gray-200' : 'bg-gray-50 text-gray-800'} border ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                {resource.content}
              </div>
            )}

            {/* ── File ── */}
            {resource.resource_type === 'file' && (
              <div className="mb-5 space-y-3">
                {/* PDF preview — full first page */}
                {resource.file_url && (
                  (resource.file_url.toLowerCase().endsWith('.pdf') || resource.file_name?.toLowerCase().endsWith('.pdf'))
                    ? (
                      <div
                        className={`rounded-xl overflow-hidden border max-w-4xl ${isDark ? 'border-slate-700' : 'border-gray-200'}`}
                      >
                        <iframe
                          src={`${resource.file_url}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                          className="border-0 w-full"
                          style={{ height: '500px' }}
                          title="PDF Preview"
                        />
                      </div>
                    ) : null
                )}
                {/* Download / view link */}
                <div className={`rounded-xl p-4 flex items-center justify-between gap-3 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'} border`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl flex-shrink-0">📎</span>
                    <span className={`text-sm font-medium truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                      {resource.file_name ?? 'Attached file'}
                    </span>
                  </div>
                  {resource.file_url && (
                    <a
                      href={resource.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                    >
                      Open ↗
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* ── Google Drive ── (shouldn't land here normally, but handle gracefully) */}
            {resource.resource_type === 'google_drive' && resource.content && (
              <div className="mb-5">
                <a
                  href={resource.content}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 text-sm font-medium underline ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
                >
                  Open in Google Drive ↗
                </a>
              </div>
            )}

            {/* Like / Dislike */}
            <div className={`flex items-center gap-2 pt-4 border-t ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
              <button
                onClick={() => handleVote('like')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  userVote === 'like'
                    ? 'bg-green-600 text-white'
                    : isDark
                    ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>👍</span>
                <span>{likeCount}</span>
                <span>Helpful</span>
              </button>
              <button
                onClick={() => handleVote('dislike')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  userVote === 'dislike'
                    ? 'bg-red-600 text-white'
                    : isDark
                    ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>👎</span>
                <span>{dislikeCount}</span>
                <span>Not helpful</span>
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
