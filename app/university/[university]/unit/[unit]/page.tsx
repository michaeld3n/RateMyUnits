'use client';

import { useEffect, useState, useRef } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdUnit from '@/components/AdUnit';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';
import { getUnitBySlugSync } from '@/lib/units-data';
import { getReviewStats, getRecentReviews, ReviewStats } from '@/lib/supabase';

interface Review {
  id: string;
  overall_rating: number;
  instructional_clarity: number;
  workload: number;
  difficulty: number;
  assessment_fairness: number;
  content_clarity: number;
  support_access: number;
  value_for_effort: number;
  enjoyment: number;
  stress: number;
  career_relevance: number;
  learning_value: number;
  satisfaction: number;
  review_text: string;
  study_tips: string | null;
  semester: string;
  year: number;
  display_name: string;
  created_at: string;
  like_count: number;
  dislike_count: number;
  grade_received?: string | null;
}

const universities: Record<string, { name: string; logo: string }> = {
  usyd: {
    name: 'University of Sydney',
    logo: 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg'
  },
  uoa: {
    name: 'University of Auckland',
    logo: 'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj'
  },
  unsw: {
    name: 'University of New South Wales',
    logo: 'https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj'
  },
  uwa: {
    name: 'University of Western Australia',
    logo: 'https://coursera-university-assets.s3.amazonaws.com/fa/e5fc20724e11e5bf36bff635f1f3bb/UWA-Full-Ver-CMYK3.png'
  }
};

// Star Rating Component with partial stars
function StarRating({ rating, theme, showValue = true }: { rating: number; theme: string; showValue?: boolean }) {
  // Convert 5-star rating to 10-star scale for display
  const ratingOutOf10 = rating * 2;
  const fullStars = Math.floor(rating); // Still use 5 stars visually
  const partialStar = rating - fullStars;
  const emptyStars = 5 - Math.ceil(rating);

  return (
    <div className="flex items-center gap-1 md:gap-2">
      {/* Stars */}
      <div className="flex gap-0.5">
        {/* Full stars */}
        {[...Array(fullStars)].map((_, i) => (
          <span key={`full-${i}`} className="text-yellow-500 text-base md:text-2xl leading-none">★</span>
        ))}
        
        {/* Partial star */}
        {partialStar > 0 && (
          <span className="relative text-base md:text-2xl leading-none">
            <span className={theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}>★</span>
            <span 
              className="absolute top-0 left-0 overflow-hidden text-yellow-500"
              style={{ width: `${partialStar * 100}%` }}
            >
              ★
            </span>
          </span>
        )}
        
        {/* Empty stars */}
        {[...Array(emptyStars)].map((_, i) => (
          <span 
            key={`empty-${i}`} 
            className={`text-base md:text-2xl leading-none ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`}
          >
            ★
          </span>
        ))}
      </div>
      
      {/* Numerical value */}
      {showValue && (
        <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          {rating.toFixed(1)}/5
        </span>
      )}
    </div>
  );
}

// Review Card Component with Like/Dislike functionality
function ReviewCard({ review, theme }: { review: Review; theme: string }) {
  const reviewId = review.id; // Store review ID to ensure closure captures correct value
  console.log(`[ReviewCard] Rendering for review ID: ${reviewId}`);
  
  const [likeCount, setLikeCount] = useState(review.like_count || 0);
  const [dislikeCount, setDislikeCount] = useState(review.dislike_count || 0);
  const [userVote, setUserVote] = useState<'like' | 'dislike' | null>(null);
  const [canDeselect, setCanDeselect] = useState(false);

  // Track pending vote to send when user leaves page
  const pendingVoteRef = useRef<{reviewId: string, voteType: 'like' | 'dislike'} | null>(null);
  const deselectTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Submit pending vote when component unmounts or page unloads
  useEffect(() => {
    const submitPendingVote = () => {
      if (pendingVoteRef.current) {
        const { reviewId: voteReviewId, voteType } = pendingVoteRef.current;
        console.log(`[ReviewCard ${reviewId}] Submitting pending ${voteType} vote for review ${voteReviewId} on page leave`);
        
        // Use sendBeacon for reliable submission when leaving page
        const data = JSON.stringify({ reviewId: voteReviewId, voteType });
        navigator.sendBeacon('/api/reviews/vote', data);
      }
    };

    // Listen for page unload
    window.addEventListener('beforeunload', submitPendingVote);
    
    // Cleanup on unmount
    return () => {
      window.removeEventListener('beforeunload', submitPendingVote);
      submitPendingVote(); // Also submit when component unmounts
      
      // Clear timer if exists
      if (deselectTimerRef.current) {
        clearTimeout(deselectTimerRef.current);
      }
    };
  }, [reviewId]);

  const handleVote = (voteType: 'like' | 'dislike') => {
    console.log(`[ReviewCard ${reviewId}] Vote clicked: ${voteType}`);
    
    // If clicking same button, toggle it off (deselect)
    if (userVote === voteType) {
      console.log(`[ReviewCard ${reviewId}] Deselecting ${voteType}`);
      
      // Decrease count
      if (voteType === 'like') {
        setLikeCount(prev => Math.max(review.like_count || 0, prev - 1));
      } else {
        setDislikeCount(prev => Math.max(review.dislike_count || 0, prev - 1));
      }

      // Clear vote
      setUserVote(null);
      setCanDeselect(false);
      pendingVoteRef.current = null;
      
      // Clear timer
      if (deselectTimerRef.current) {
        clearTimeout(deselectTimerRef.current);
        deselectTimerRef.current = null;
      }
      
      return;
    }
    
    // If clicking opposite button, switch vote
    if (userVote && userVote !== voteType) {
      console.log(`[ReviewCard ${reviewId}] Switching from ${userVote} to ${voteType}`);
      
      // Decrease old count
      if (userVote === 'like') {
        setLikeCount(prev => Math.max(review.like_count || 0, prev - 1));
      } else {
        setDislikeCount(prev => Math.max(review.dislike_count || 0, prev - 1));
      }
      
      // Increase new count
      if (voteType === 'like') {
        setLikeCount(prev => prev + 1);
      } else {
        setDislikeCount(prev => prev + 1);
      }
      
      // Update vote
      setUserVote(voteType);
      setCanDeselect(false);
      pendingVoteRef.current = { reviewId, voteType };
      
      // Clear old timer and start new one
      if (deselectTimerRef.current) {
        clearTimeout(deselectTimerRef.current);
      }
      
      deselectTimerRef.current = setTimeout(() => {
        console.log(`[ReviewCard ${reviewId}] Deselection enabled after 3 seconds`);
        setCanDeselect(true);
      }, 3000);
      
      return;
    }
    
    // New vote
    console.log(`[ReviewCard ${reviewId}] Processing ${voteType} vote`);

    // Update UI immediately
    if (voteType === 'like') {
      setLikeCount(prev => prev + 1);
    } else {
      setDislikeCount(prev => prev + 1);
    }

    // Mark as voted
    setUserVote(voteType);

    // Store pending vote with THIS specific review ID
    pendingVoteRef.current = { reviewId, voteType };
    console.log(`[ReviewCard ${reviewId}] Stored pending vote:`, pendingVoteRef.current);

    // Enable deselection after 3 seconds
    deselectTimerRef.current = setTimeout(() => {
      console.log(`[ReviewCard ${reviewId}] Deselection enabled after 3 seconds`);
      setCanDeselect(true);
    }, 3000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getRatingColor = (rating: number) => {
    // Smooth red to green spectrum based on rating (0-10 scale)
    // 0 = red (255, 0, 0), 5 = yellow (255, 255, 0), 10 = green (0, 255, 0)
    const normalized = Math.max(0, Math.min(10, rating)) / 10; // Normalize to 0-1
    
    let r, g;
    if (normalized <= 0.5) {
      // Red to yellow (0-5 rating)
      r = 255;
      g = Math.round(normalized * 2 * 255);
    } else {
      // Yellow to green (5-10 rating)
      r = Math.round((1 - (normalized - 0.5) * 2) * 255);
      g = 255;
    }
    
    return `rgb(${r}, ${g}, 0)`;
  };

  // Convert grade string to a 0-100 score for color mapping
  const gradeToScore = (grade: string): number => {
    const lower = grade.toLowerCase();
    if (lower === 'fail') return 40;
    if (lower === 'pass') return 50;
    if (lower === 'credit') return 65;
    if (lower === 'distinction') return 75;
    if (lower === 'high distinction') return 85;
    const num = parseFloat(grade);
    return isNaN(num) ? 50 : Math.max(0, Math.min(100, num));
  };

  // Dim hsl color from score 0-100, midpoint at 60 (red → yellow → green)
  // Quadratic curve below 60 keeps low scores redder for longer
  const getGradeColor = (grade: string): string => {
    const score = gradeToScore(grade);
    const hue = score <= 60
      ? Math.pow(score / 60, 2) * 60          // quadratic: stays red longer below 60
      : 60 + ((score - 60) / 40) * 60; // 60→100 maps to hue 60→120 (yellow→green)
    return `hsl(${hue}, 55%, 38%)`;
  };

  // Convert 5-star rating to 10-star scale for display
  const ratingOutOf10 = review.overall_rating * 2;

  return (
    <div
      className={`border ${
        theme === 'dark' ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'
      } rounded-md md:rounded-lg p-2 md:p-4`}
    >
      {/* Compact Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 md:gap-0 mb-2 md:mb-3">
        <div className="flex items-center gap-1.5 md:gap-2 flex-wrap">
          <span className="text-sm md:text-lg" style={{ color: getRatingColor(ratingOutOf10) }}>★</span>
          <span className="text-sm md:text-lg font-bold" style={{ color: getRatingColor(ratingOutOf10) }}>
            {ratingOutOf10.toFixed(1)}
          </span>
          <span className={`text-sm md:text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            {review.display_name}
          </span>
          <span className={`text-xs md:text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
            {formatDate(review.created_at)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {review.grade_received && (
            <span
              className="text-xs md:text-xs px-1.5 md:px-2 py-0.5 md:py-1 rounded whitespace-nowrap text-white font-medium"
              style={{ backgroundColor: getGradeColor(review.grade_received) }}
            >
              Unit Grade: {review.grade_received}
            </span>
          )}
          <span className={`text-xs md:text-xs px-1.5 md:px-2 py-0.5 md:py-1 rounded whitespace-nowrap ${
            theme === 'dark' ? 'bg-slate-700' : 'bg-gray-600'
          } text-white font-medium`}>
            {review.semester} {review.year}
          </span>
        </div>
      </div>

      {/* Review Content (only show if text exists) */}
      {review.review_text && review.review_text.trim() !== '' && (
        <div className="mb-2 md:mb-3">
          <p className={`text-sm md:text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            {review.review_text}
          </p>
        </div>
      )}

      {/* Study Tips (only show if tips exist and on desktop) */}
      {review.study_tips && review.study_tips.trim() !== '' && (
        <div className={`mb-2 md:mb-3 p-2 md:p-3 rounded-md md:rounded-lg ${
          theme === 'dark' ? 'bg-slate-700/50' : 'bg-blue-50'
        }`}>
          <div className={`text-xs md:text-xs font-semibold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>
            💡 Study Tips
          </div>
          <p className={`text-sm md:text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            {review.study_tips}
          </p>
        </div>
      )}

      {/* Component Ratings - 2 Rows Grid */}
      <div className="mb-2 md:mb-3">
        <p className={`text-xs md:text-[10px] font-semibold mb-1 md:mb-1.5 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
          COMPONENT RATINGS
        </p>
        <div className="grid grid-cols-6 md:grid-cols-6 gap-x-1 md:gap-x-2 gap-y-1 md:gap-y-1">
          {/* Row 1: Academic Components */}
          {review.instructional_clarity > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">📚</span> <span className="hidden md:inline">Teaching: </span><span className="font-semibold">{review.instructional_clarity.toFixed(1)}</span>
            </span>
          )}
          {review.difficulty > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">🎯</span> <span className="hidden md:inline">Difficulty: </span><span className="font-semibold">{review.difficulty.toFixed(1)}</span>
            </span>
          )}
          {review.workload > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">⏱️</span> <span className="hidden md:inline">Workload: </span><span className="font-semibold">{review.workload.toFixed(1)}</span>
            </span>
          )}
          {review.assessment_fairness > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">✅</span> <span className="hidden md:inline">Assessment: </span><span className="font-semibold">{review.assessment_fairness.toFixed(1)}</span>
            </span>
          )}
          {review.content_clarity > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">📖</span> <span className="hidden md:inline">Organization: </span><span className="font-semibold">{review.content_clarity.toFixed(1)}</span>
            </span>
          )}
          {review.support_access > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">🆘</span> <span className="hidden md:inline">Support: </span><span className="font-semibold">{review.support_access.toFixed(1)}</span>
            </span>
          )}
          
          {/* Row 2: Experience Components */}
          {review.enjoyment > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">😊</span> <span className="hidden md:inline">Enjoyment: </span><span className="font-semibold">{review.enjoyment.toFixed(1)}</span>
            </span>
          )}
          {review.stress > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">😰</span> <span className="hidden md:inline">Stress: </span><span className="font-semibold">{review.stress.toFixed(1)}</span>
            </span>
          )}
          {review.value_for_effort > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">💪</span> <span className="hidden md:inline">Value: </span><span className="font-semibold">{review.value_for_effort.toFixed(1)}</span>
            </span>
          )}
          {review.career_relevance > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">💼</span> <span className="hidden md:inline">Career: </span><span className="font-semibold">{review.career_relevance.toFixed(1)}</span>
            </span>
          )}
          {review.learning_value > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">🎓</span> <span className="hidden md:inline">Learning: </span><span className="font-semibold">{review.learning_value.toFixed(1)}</span>
            </span>
          )}
          {review.satisfaction > 0 && (
            <span className={`text-xs leading-tight ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="text-sm">⭐</span> <span className="hidden md:inline">Satisfaction: </span><span className="font-semibold">{review.satisfaction.toFixed(1)}</span>
            </span>
          )}
        </div>
      </div>

      {/* Like/Dislike Buttons */}
      <div className={`flex items-center gap-1.5 md:gap-3 pt-2 md:pt-3 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}>
        <button
          onClick={() => handleVote('like')}
          className={`flex items-center gap-0.5 md:gap-1.5 px-2 md:px-3 py-1 md:py-1.5 rounded text-xs md:text-xs transition-all ${
            userVote === 'like'
              ? 'bg-green-600 text-white cursor-pointer'
              : theme === 'dark'
              ? 'bg-slate-700 text-gray-300 hover:bg-slate-600 cursor-pointer'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300 cursor-pointer'
          }`}
        >
          <span className="text-sm">👍</span>
          <span className="font-medium">{likeCount}</span>
          <span>Helpful</span>
        </button>
        
        <button
          onClick={() => handleVote('dislike')}
          className={`flex items-center gap-0.5 md:gap-1.5 px-2 md:px-3 py-1 md:py-1.5 rounded text-xs md:text-xs transition-all ${
            userVote === 'dislike'
              ? 'bg-red-600 text-white cursor-pointer'
              : theme === 'dark'
              ? 'bg-slate-700 text-gray-300 hover:bg-slate-600 cursor-pointer'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300 cursor-pointer'
          }`}
        >
          <span className="text-sm">👎</span>
          <span className="font-medium">{dislikeCount}</span>
          <span>Not Helpful</span>
        </button>
      </div>
    </div>
  );
}

export default function UnitPage() {
  const params = useParams();
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages, backgroundEnabled } = useBackground();
  const universitySlug = params.university as string;
  const unitSlug = params.unit as string;
  
  // Get unit data from lib/units-data.ts
  const unit = getUnitBySlugSync(universitySlug, unitSlug);
  const university = universities[universitySlug];

  // State for Supabase data
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering and pagination state (default to 'likes' - Most Helpful)
  const [sortBy, setSortBy] = useState<'likes' | 'recent' | 'controversial' | 'rating' | 'semester'>('likes');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [displayCount, setDisplayCount] = useState(2);
  const [filterExpanded, setFilterExpanded] = useState(false);

  // Fetch review statistics from Supabase
  useEffect(() => {
    async function fetchReviewData() {
      if (!unit) return;
      
      console.log('🔍 Fetching reviews for unit:', unit.code);
      setLoading(true);
      try {
        const uniSlug = Array.isArray(params.university) ? params.university[0] : params.university;
        
        const [stats, recentReviews] = await Promise.all([
          getReviewStats(unit.code, uniSlug),
          getRecentReviews(unit.code, uniSlug, 10)
        ]);
        
        console.log('📊 Review stats:', stats);
        setReviewStats(stats);
        setReviews(recentReviews as Review[]);
      } catch (error) {
        console.error('❌ Error fetching review data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchReviewData();
  }, [unit]);

  // Default to 0 for all ratings if no data from Supabase
  const totalReviews = reviewStats?.totalReviews || 0;
  const averageRating = reviewStats?.averageRating || 0;
  const dims = reviewStats?.dimensionAverages || {
    instructional_clarity: 0,
    workload: 0,
    difficulty: 0,
    assessment_fairness: 0,
    content_clarity: 0,
    support_access: 0,
    value_for_effort: 0,
    enjoyment: 0,
    stress: 0,
    career_relevance: 0,
    learning_value: 0,
    satisfaction: 0,
  };

  if (!unit) {
    return (
      <div className={`min-h-screen relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        {/* Background for not found page - REMOVED */}
        
        <div className="relative z-10">
          <Header />
          <main className="pt-28 pb-16">
            <div className="max-w-7xl mx-auto px-6 text-center">
              <h1 className={`text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Unit Not Found</h1>
              <Link href={`/university/${universitySlug}`} className="text-blue-600 hover:text-blue-700 mt-4 inline-block">
                ← Back to University
              </Link>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
      {/* Full Page Cycling Background - REMOVED */}
      
      <Header />

      <main className="pt-16 md:pt-24 pb-6 md:pb-16 relative z-10">
        <div className="max-w-5xl mx-auto px-2 md:px-6">
          {/* Breadcrumb */}
          <div className="mb-2 md:mb-6 flex items-center justify-center flex-wrap gap-x-1 gap-y-0.5 md:gap-x-2 text-[11px] md:text-sm text-center">
            <Link href="/universities" className={`hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              Universities
            </Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link href={`/university/${universitySlug}`} className={`hover:underline max-w-[120px] sm:max-w-none truncate ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
              {university.name}
            </Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>{unit.displayCode ?? unit.code}</span>
          </div>

          {/* Unit Header */}
          <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-xl md:rounded-3xl shadow-2xl p-3 md:p-8 mb-3 md:mb-6`}>
            <div className="flex items-start justify-between mb-2 md:mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-1.5 md:gap-3 mb-1.5 md:mb-2 flex-wrap">
                  <h1 className={`text-lg md:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {unit.displayCode ?? unit.code}
                  </h1>
                  <span className={`px-1.5 md:px-3 py-0.5 md:py-1 rounded-full text-xs font-semibold ${
                    theme === 'dark' ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {unit.faculty}
                  </span>
                  <Link
                    href={`/university/${universitySlug}/unit/${unitSlug}/resources`}
                    className="inline-block px-4 py-2 rounded-xl text-sm md:text-base font-semibold transition-all bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Access {unit.displayCode ?? unit.code} Resources
                  </Link>
                </div>
                <h2 className={`text-xs md:text-xl font-semibold mb-1.5 md:mb-3 leading-tight ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                  {unit.name}
                </h2>
              </div>
              <Link href={`/university/${universitySlug}`}>
                <img 
                  src={university.logo} 
                  alt={university.name}
                  className="w-10 h-10 md:w-20 md:h-20 object-cover rounded-md md:rounded-lg ml-1.5 md:ml-4 cursor-pointer hover:opacity-80 transition-opacity"
                />
              </Link>
            </div>

            <div className={`grid grid-cols-3 md:grid-cols-3 gap-1 md:gap-4 p-1.5 md:p-4 rounded-md md:rounded-xl mb-2 md:mb-4 text-xs md:text-base ${
              theme === 'dark' ? 'bg-slate-800' : 'bg-gray-50'
            }`}>
              <div className="text-center">
                <p className={`text-xs md:text-xs font-semibold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  University
                </p>
                <Link 
                  href={`/university/${universitySlug}`}
                  className={`text-sm md:text-lg font-bold ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'} transition-colors cursor-pointer block underline decoration-1 underline-offset-1 leading-tight`}
                >
                  {university.name}
                </Link>
              </div>
              <div className="text-center">
                <p className={`text-xs md:text-xs font-semibold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Major{unit.majors && unit.majors.length > 1 ? 's' : ''}
                </p>
                <div className="flex flex-wrap gap-0.5 md:gap-2 justify-center">
                  {unit.majors && unit.majors.length > 0 ? (
                    unit.majors.map((major, index) => (
                      <span 
                        key={index}
                        className={`px-1 md:px-3 py-0.5 md:py-1 rounded-full text-xs md:text-sm font-semibold ${
                          theme === 'dark' ? 'bg-teal-900 text-teal-200' : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        {major}
                      </span>
                    ))
                  ) : (
                    <p className={`text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Not specified
                    </p>
                  )}
                </div>
              </div>
              <div className="text-center">
                <p className={`text-xs font-semibold mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Degree
                </p>
                <Link 
                  href={`/university/${universitySlug}/degree/${unit.faculty.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`}
                  className={`text-[9px] md:text-lg font-bold ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'} transition-colors cursor-pointer block underline decoration-1 underline-offset-1 leading-tight`}
                >
                  {unit.faculty}
                </Link>
              </div>
            </div>

            {/* Overall Rating - Large Display */}
            <div className={`p-2 md:p-6 rounded-lg md:rounded-xl ${
              theme === 'dark' ? 'bg-slate-800' : 'bg-gray-50'
            }`}>
              <p className={`text-sm md:text-xl font-bold mb-2 md:mb-4 text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Overall Rating
              </p>
              {loading ? (
                /* Loading Skeleton */
                <div className="flex items-center gap-3 md:gap-6 justify-center">
                  {/* Left Side - Review Count Skeleton */}
                  <div className="text-center">
                    <div className={`h-10 w-10 md:h-20 md:w-20 rounded-lg mb-2 animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                    <div className={`h-3 md:h-4 w-12 md:w-16 rounded mx-auto animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                  </div>

                  {/* Vertical Divider */}
                  <div className={`w-px h-16 md:h-32 ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>

                  {/* Right Side - Stars Skeleton */}
                  <div className="flex flex-col items-center gap-1.5 md:gap-3">
                    <div className="flex gap-0.5 md:gap-1">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                        <div key={star} className={`w-4 h-4 md:w-8 md:h-8 rounded animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                      ))}
                    </div>
                    <div className={`h-6 md:h-10 w-24 md:w-32 rounded animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                  </div>
                </div>
              ) : totalReviews > 0 ? (
                <div className="flex items-center gap-2 md:gap-6 justify-center">
                  {/* Left Side - Review Count */}
                  <div className="text-center">
                    <p className={`text-3xl md:text-6xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {totalReviews}
                    </p>
                    <p className={`text-xs md:text-base mt-0.5 md:mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {totalReviews === 1 ? 'review' : 'reviews'}
                    </p>
                  </div>

                  {/* Vertical Divider */}
                  <div className={`w-px h-16 md:h-32 ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>

                  {/* Right Side - 10 Stars with Precise Fill */}
                  <div className="flex flex-col items-center gap-1 md:gap-3">
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
                        const ratingOutOf10 = averageRating * 2; // Convert 5.0 scale to 10.0 scale
                        const fillPercentage = Math.max(0, Math.min(100, (ratingOutOf10 - (star - 1)) * 100));
                        
                        // Calculate gradient color for this rating
                        const getRatingColor = (rating: number) => {
                          const normalized = Math.max(0, Math.min(10, rating)) / 10;
                          let r, g;
                          if (normalized <= 0.5) {
                            r = 255;
                            g = Math.round(normalized * 2 * 255);
                          } else {
                            r = Math.round((1 - (normalized - 0.5) * 2) * 255);
                            g = 255;
                          }
                          return `rgb(${r}, ${g}, 0)`;
                        };
                        
                        return (
                          <div key={star} className="relative w-4 h-4 md:w-8 md:h-8">
                            {/* Background star (gray) */}
                            <span className={`absolute inset-0 text-base md:text-3xl leading-none ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`}>
                              ★
                            </span>
                            {/* Foreground star (gradient color) with clip */}
                            <span 
                              className="absolute inset-0 text-base md:text-3xl leading-none overflow-hidden"
                              style={{ 
                                clipPath: `inset(0 ${100 - fillPercentage}% 0 0)`,
                                color: getRatingColor(ratingOutOf10)
                              }}
                            >
                              ★
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <span className={`text-xl md:text-4xl font-bold ${theme === 'dark' ? 'text-yellow-500' : 'text-yellow-600'}`}>
                      {(averageRating * 2).toFixed(1)} / 10.0
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 md:gap-6 justify-center">
                  {/* Left Side - Review Count */}
                  <div className="text-center">
                    <p className={`text-3xl md:text-6xl font-bold ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`}>
                      0
                    </p>
                    <p className={`text-xs md:text-base mt-1 md:mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      reviews
                    </p>
                  </div>

                  {/* Vertical Divider */}
                  <div className={`w-px h-16 md:h-32 ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>

                  {/* Right Side - 10 Stars (Empty) */}
                  <div className="flex flex-col items-center gap-1.5 md:gap-3">
                    <div className="flex gap-0.5 md:gap-1">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                        <span
                          key={star}
                          className={`text-base md:text-3xl ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <p className={`text-xs md:text-base italic ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      No reviews yet
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Component Ratings */}
            <div className="mt-3 md:mt-6">
              <h3 className={`text-sm md:text-xl font-bold mb-1.5 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Component Ratings
              </h3>
              <p className={`text-xs mb-2 md:mb-4 italic ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Note: Higher ratings indicate more favorable outcomes across all dimensions
              </p>

              {/* Academics Section */}
              <div className={`p-2 md:p-4 rounded-lg md:rounded-xl mb-2 md:mb-4 ${
                theme === 'dark' ? 'bg-slate-800' : 'bg-gray-50'
              }`}>
                <h4 className={`text-sm md:text-xl font-bold mb-2 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Academics
                </h4>
                {loading ? (
                  /* Loading Skeleton for Academics */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className={`h-5 w-32 rounded mb-1 animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                          <div className={`h-3 w-48 rounded animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <div key={star} className={`w-5 h-5 rounded animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 md:gap-4">
                    {[
                      { label: 'Teaching Quality', description: 'How effective was the teaching by lecturers and/or tutors?', value: dims.instructional_clarity },
                      { label: 'Manageable Difficulty', description: 'How manageable was the difficulty level?', value: dims.difficulty },
                      { label: 'Reasonable Workload', description: 'How reasonable was the workload?', value: dims.workload },
                      { label: 'Assessment Fairness', description: 'How fair and transparent was the assessment?', value: dims.assessment_fairness },
                      { label: 'Course Organization', description: 'How well-organized was the course structure?', value: dims.content_clarity },
                      { label: 'Support Availability', description: 'How available was support when needed?', value: dims.support_access }
                    ].map((rating, index) => (
                      <div key={index} className="flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-3">
                        <div className="flex-1 min-w-0">
                          <div className={`text-[11px] md:text-base font-bold leading-tight ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                            {rating.label}
                          </div>
                          <div className={`hidden md:block text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {rating.description}
                          </div>
                        </div>
                        <div className="flex-shrink-0 self-start md:self-center">
                          {totalReviews > 0 ? (
                            <StarRating rating={rating.value} theme={theme} />
                          ) : (
                            <StarRating rating={0} theme={theme} />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Student Experience Section */}
              <div className={`p-2 md:p-4 rounded-lg md:rounded-xl ${
                theme === 'dark' ? 'bg-slate-800' : 'bg-gray-50'
              }`}>
                <h4 className={`text-sm md:text-xl font-bold mb-2 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Student Experience
                </h4>
                {loading ? (
                  /* Loading Skeleton for Student Experience */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className={`h-5 w-32 rounded mb-1 animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                          <div className={`h-3 w-48 rounded animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <div key={star} className={`w-5 h-5 rounded animate-pulse ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-300'}`}></div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 md:gap-4">
                    {[
                      { label: 'Enjoyment', description: 'How enjoyable was this unit?', value: dims.enjoyment },
                      { label: 'Low Stress Levels', description: 'How manageable were the stress levels?', value: dims.stress },
                      { label: 'Value for Effort', description: 'How worthwhile was the effort invested?', value: dims.value_for_effort },
                      { label: 'Career Relevance', description: 'How relevant is this to your career?', value: dims.career_relevance },
                      { label: 'Learning Value', description: 'How much did you learn?', value: dims.learning_value },
                      { label: 'Satisfaction of Student Experience', description: 'How satisfied were you with the overall experience?', value: dims.satisfaction }
                    ].map((rating, index) => (
                      <div key={index} className="flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-3">
                        <div className="flex-1 min-w-0">
                          <div className={`text-[11px] md:text-base font-bold leading-tight ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                            {rating.label}
                          </div>
                          <div className={`hidden md:block text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {rating.description}
                          </div>
                        </div>
                        <div className="flex-shrink-0 self-start md:self-center">
                          {totalReviews > 0 ? (
                            <StarRating rating={rating.value} theme={theme} />
                          ) : (
                            <StarRating rating={0} theme={theme} />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Reviews Section */}
          <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-xl md:rounded-3xl shadow-xl p-3 md:p-10`}>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-0 mb-4 md:mb-8">
              <h2 className={`text-lg md:text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Student Reviews
              </h2>
              <Link
                href={`/university/${universitySlug}/unit/${unitSlug}/review`}
                className="w-full md:w-auto text-center px-2 md:px-6 py-1 md:py-3 bg-blue-600 hover:bg-blue-700 text-white rounded md:rounded-xl text-[9px] md:text-base font-bold transition-all shadow-lg hover:shadow-xl flex items-center justify-center"
              >
                Write a Review
              </Link>
            </div>

            {reviews.length === 0 ? (
              <div className="text-center py-6 md:py-12">
                <p className={`text-xl mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  No reviews yet for this unit.
                </p>
                <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Be the first to share your experience!
                </p>
              </div>
            ) : (
              <>
                {/* Filter Section - Compact Dropdown */}
                <div className="mb-6 relative inline-block">
                  {/* Filter Toggle Button */}
                  <button
                    onClick={() => setFilterExpanded(!filterExpanded)}
                    className={`px-3 md:px-4 py-1.5 md:py-2 rounded-md text-sm font-medium transition-all flex flex-row items-center justify-center gap-1.5 md:gap-2 cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-slate-700 text-white hover:bg-slate-600'
                        : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                    }`}
                  >
                    <span>Filter & Sort</span>
                    <span className="text-xs">▼</span>
                  </button>

                  {/* Dropdown Overlay */}
                  {filterExpanded && (
                    <>
                      {/* Backdrop */}
                      <div 
                        className="fixed inset-0 z-40"
                        onClick={() => setFilterExpanded(false)}
                      />
                      
                      {/* Dropdown Menu */}
                      <div className={`absolute left-0 top-full mt-2 w-[90vw] max-w-2xl rounded-lg shadow-xl z-50 ${
                        theme === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
                      }`}>
                        <div className="p-3">
                          {/* Horizontal Layout */}
                          <div className="flex flex-col md:flex-row gap-4">
                            {/* Sort By Options */}
                            <div className="flex-1">
                              <p className={`text-[9px] md:text-[10px] font-semibold mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                SORT BY
                              </p>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSortBy('likes');
                                  }}
                                  className={`flex-1 px-1.5 md:px-2 py-1 md:py-1.5 rounded text-xs transition-all cursor-pointer flex items-center justify-center whitespace-nowrap ${
                                    sortBy === 'likes'
                                      ? 'bg-blue-600 text-white'
                                      : theme === 'dark'
                                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                  }`}
                                >
                                  👍 Helpful
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSortBy('controversial');
                                  }}
                                  className={`flex-1 px-1.5 md:px-2 py-1 md:py-1.5 rounded text-xs transition-all cursor-pointer flex items-center justify-center whitespace-nowrap ${
                                    sortBy === 'controversial'
                                      ? 'bg-blue-600 text-white'
                                      : theme === 'dark'
                                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                  }`}
                                >
                                  🔥 Controversial
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSortBy('recent');
                                  }}
                                  className={`flex-1 px-1.5 md:px-2 py-1 md:py-1.5 rounded text-xs transition-all cursor-pointer flex items-center justify-center whitespace-nowrap ${
                                    sortBy === 'recent'
                                      ? 'bg-blue-600 text-white'
                                      : theme === 'dark'
                                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                  }`}
                                >
                                  ✨ New
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSortBy('rating');
                                  }}
                                  className={`flex-1 px-1.5 md:px-2 py-1 md:py-1.5 rounded text-xs transition-all cursor-pointer flex items-center justify-center whitespace-nowrap ${
                                    sortBy === 'rating'
                                      ? 'bg-blue-600 text-white'
                                      : theme === 'dark'
                                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                  }`}
                                >
                                  ⭐ Rating
                                </button>
                              </div>
                            </div>

                            {/* Sort Order */}
                            <div className="md:w-48">
                              <p className={`text-[9px] md:text-[10px] font-semibold mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                ORDER
                              </p>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSortOrder('asc');
                                  }}
                                  className={`flex-1 px-1.5 md:px-2 py-1 md:py-1.5 rounded text-xs transition-all cursor-pointer flex items-center justify-center whitespace-nowrap ${
                                    sortOrder === 'asc'
                                      ? 'bg-blue-600 text-white'
                                      : theme === 'dark'
                                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                  }`}
                                >
                                  ↑ Ascending
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSortOrder('desc');
                                  }}
                                  className={`flex-1 px-1.5 md:px-2 py-1 md:py-1.5 rounded text-xs transition-all cursor-pointer flex items-center justify-center whitespace-nowrap ${
                                    sortOrder === 'desc'
                                      ? 'bg-blue-600 text-white'
                                      : theme === 'dark'
                                      ? 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                  }`}
                                >
                                  ↓ Descending
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Sorted and Paginated Reviews */}
                <div className="space-y-4">
                  {(() => {
                    // Filter out reviews with no text AND no tips
                    let filteredReviews = reviews.filter(review => {
                      const hasText = review.review_text && review.review_text.trim() !== '';
                      const hasTips = review.study_tips && review.study_tips.trim() !== '';
                      return hasText || hasTips; // Show if at least one exists
                    });
                    
                    // Sort reviews based on selected filter
                    let sortedReviews = [...filteredReviews];
                    
                    if (sortBy === 'likes') {
                      sortedReviews.sort((a, b) => {
                        const likeDiff = b.like_count - a.like_count;
                        if (likeDiff !== 0) return sortOrder === 'desc' ? likeDiff : -likeDiff;
                        // If same likes, sort by date
                        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                      });
                    } else if (sortBy === 'recent') {
                      sortedReviews.sort((a, b) => {
                        const dateDiff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                        return sortOrder === 'desc' ? dateDiff : -dateDiff;
                      });
                    } else if (sortBy === 'controversial') {
                      sortedReviews.sort((a, b) => {
                        const diff = b.dislike_count - a.dislike_count;
                        return sortOrder === 'desc' ? diff : -diff;
                      });
                    } else if (sortBy === 'rating') {
                      sortedReviews.sort((a, b) => {
                        const diff = b.overall_rating - a.overall_rating;
                        return sortOrder === 'desc' ? diff : -diff;
                      });
                    } else if (sortBy === 'semester') {
                      sortedReviews.sort((a, b) => {
                        // Sort by year first, then semester
                        const yearDiff = b.year - a.year;
                        if (yearDiff !== 0) return sortOrder === 'desc' ? yearDiff : -yearDiff;
                        
                        // Semester order: S1 < S2 < Summer
                        const semesterOrder: Record<string, number> = { 'S1': 1, 'S2': 2, 'Summer': 3 };
                        const semDiff = (semesterOrder[b.semester] || 0) - (semesterOrder[a.semester] || 0);
                        return sortOrder === 'desc' ? semDiff : -semDiff;
                      });
                    }
                    
                    // Show only displayCount reviews
                    const visibleReviews = sortedReviews.slice(0, displayCount);
                    
                    return visibleReviews.map((review) => (
                      <ReviewCard key={review.id} review={review} theme={theme} />
                    ));
                  })()}
                </div>

                {/* Load More / Show Less Buttons */}
                <div className="flex justify-center gap-2 md:gap-4 mt-3 md:mt-6">
                  {(() => {
                    // Calculate filtered review count (exclude reviews with no text AND no tips)
                    const filteredCount = reviews.filter(review => {
                      const hasText = review.review_text && review.review_text.trim() !== '';
                      const hasTips = review.study_tips && review.study_tips.trim() !== '';
                      return hasText || hasTips;
                    }).length;
                    
                    return (
                      <>
                        {displayCount < filteredCount && (
                          <button
                            onClick={() => setDisplayCount(prev => prev + 2)}
                            className={`px-2 md:px-6 py-1 md:py-3 rounded text-[8px] md:text-base font-medium transition-all flex items-center justify-center cursor-pointer ${
                              theme === 'dark'
                                ? 'bg-slate-700 text-white hover:bg-slate-600'
                                : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                            }`}
                          >
                            Show More ({filteredCount - displayCount} remaining)
                          </button>
                        )}
                        {displayCount > 2 && (
                          <button
                            onClick={() => setDisplayCount(2)}
                            className={`px-2 md:px-6 py-1 md:py-3 rounded text-[8px] md:text-base font-medium transition-all flex items-center justify-center cursor-pointer ${
                              theme === 'dark'
                                ? 'bg-slate-700 text-white hover:bg-slate-600'
                                : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                            }`}
                          >
                            Show Less
                          </button>
                        )}
                      </>
                    );
                  })()}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      {/* Ad — above footer */}
      <AdUnit slot="9606330226" className="max-w-4xl mx-auto px-4 py-6" />
      <Footer />
    </div>
  );
}
