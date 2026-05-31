'use client';

import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';

interface UnitCardProps {
  unit: {
    id: string;
    code: string;
    displayCode?: string;
    name: string;
    faculty: string;
    majors?: string[];
  };
  universitySlug: string;
  reviewCount: number;
  averageRating: number;
  academicsRating?: number;
  studentExperienceRating?: number;
  resourceCount?: number;
}

// Star Rating Component with partial stars
function StarRating({ rating, size = 'sm', useGradient = false }: { rating: number; size?: 'xs' | 'sm' | 'lg'; useGradient?: boolean }) {
  const fullStars = Math.floor(rating);
  const partialStar = rating - fullStars;
  const emptyStars = 5 - Math.ceil(rating);
  
  const sizeClass = size === 'lg' ? 'text-xl' : size === 'xs' ? 'text-[10px]' : 'text-sm';

  // Calculate gradient color for overall rating (0-10 scale)
  const getRatingColor = (rating: number) => {
    const ratingOutOf10 = rating * 2; // Convert 5.0 scale to 10.0 scale
    const normalized = Math.max(0, Math.min(10, ratingOutOf10)) / 10;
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

  const starColor = useGradient ? getRatingColor(rating) : undefined;

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {/* Full stars */}
        {[...Array(fullStars)].map((_, i) => (
          <span 
            key={`full-${i}`} 
            className={`${sizeClass} ${!useGradient && 'text-yellow-500'}`}
            style={useGradient ? { color: starColor } : undefined}
          >
            ★
          </span>
        ))}
        
        {/* Partial star */}
        {partialStar > 0 && (
          <span className={`${sizeClass} relative`}>
            <span className="text-gray-300">★</span>
            <span 
              className={`absolute top-0 left-0 overflow-hidden ${!useGradient && 'text-yellow-500'}`}
              style={useGradient ? { width: `${partialStar * 100}%`, color: starColor } : { width: `${partialStar * 100}%` }}
            >
              ★
            </span>
          </span>
        )}
        
        {/* Empty stars */}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={`empty-${i}`} className={`${sizeClass} text-gray-300`}>★</span>
        ))}
      </div>
    </div>
  );
}

export default function UnitCard({ 
  unit, 
  universitySlug, 
  reviewCount,
  averageRating,
  academicsRating = 0,
  studentExperienceRating = 0,
  resourceCount = 0
}: UnitCardProps) {
  const { theme } = useTheme();

  return (
    <Link
      href={`/university/${universitySlug}/unit/${unit.id}`}
      className={`block border-2 ${
        theme === 'dark' 
          ? 'border-slate-700 bg-slate-800 hover:bg-slate-750' 
          : 'border-gray-200 bg-white hover:bg-gray-50'
      } rounded-lg md:rounded-xl p-2 md:p-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5`}
    >
      {/* Mobile Layout (2 per row) */}
      <div className="md:hidden">
        <div className="mb-2">
          <h3 className={`text-xs font-bold mb-0.5 truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {unit.displayCode ?? unit.code}
          </h3>
          <p className={`text-[10px] mb-1 leading-tight line-clamp-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            {unit.name}
          </p>
          <span className={`inline-block px-1.5 py-0.5 rounded-full text-[8px] font-semibold ${
            theme === 'dark' ? 'bg-purple-900 text-purple-200' : 'bg-purple-100 text-purple-800'
          }`}>
            {unit.faculty}
          </span>
        </div>

        {/* Overall Rating Only */}
        <div className={`pt-2 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[9px] font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              OVERALL
            </span>
            <div className="flex items-center gap-0.5">
              {reviewCount > 0 ? (
                <>
                  <StarRating rating={averageRating} size="xs" useGradient={true} />
                  <span className={`text-[9px] ml-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    ({reviewCount})
                  </span>
                </>
              ) : (
                <span className={`text-[9px] ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                  No reviews
                </span>
              )}
            </div>
          </div>
          <div className={`flex items-center justify-between mt-1 pt-1 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-gray-100'}`}>
            <span className={`text-[9px] font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              RESOURCES
            </span>
            <span className={`text-[9px] font-bold ${resourceCount > 0 ? (theme === 'dark' ? 'text-purple-400' : 'text-purple-600') : (theme === 'dark' ? 'text-gray-500' : 'text-gray-400')}`}>
              {resourceCount > 0 ? resourceCount : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Desktop Layout (existing) */}
      <div className="hidden md:flex gap-6 items-center">
        {/* Left Side - Unit Info */}
        <div className="flex-1 min-w-0">
          <h3 className={`text-xl font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {unit.displayCode ?? unit.code}
          </h3>
          <p className={`text-base mb-2 leading-tight ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            {unit.name}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
              theme === 'dark' ? 'bg-purple-900 text-purple-200' : 'bg-purple-100 text-purple-800'
            }`}>
              {unit.faculty}
            </span>
            {unit.majors && unit.majors.map((major, index) => (
              <span 
                key={index}
                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  theme === 'dark' ? 'bg-teal-900 text-teal-200' : 'bg-teal-100 text-teal-800'
                }`}
              >
                {major}
              </span>
            ))}
          </div>
        </div>

        {/* Vertical Divider */}
        <div className={`w-px h-16 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>

        {/* Middle - Review + Resource Count */}
        <div className="flex flex-col justify-center px-3 gap-2">
          <div className="text-center">
            <p className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {reviewCount}
            </p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              reviews
            </p>
          </div>
          <div className={`h-px ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`} />
          <div className="text-center">
            <p className={`text-2xl font-bold ${resourceCount > 0 ? (theme === 'dark' ? 'text-purple-400' : 'text-purple-600') : (theme === 'dark' ? 'text-gray-500' : 'text-gray-400')}`}>
              {resourceCount}
            </p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              resources
            </p>
          </div>
        </div>

        {/* Vertical Divider */}
        <div className={`w-px h-24 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>

        {/* Right Side - Ratings */}
        <div className="w-44 flex-shrink-0">
          {/* Overall Rating - Top */}
          <div className="mb-3">
            <p className={`text-xs font-bold mb-1 text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              OVERALL
            </p>
            <div className="flex items-center justify-center gap-1">
              {reviewCount > 0 ? (
                <StarRating rating={averageRating} size="lg" useGradient={true} />
              ) : (
                <StarRating rating={0} size="lg" />
              )}
            </div>
          </div>

          {/* Divider */}
          <div className={`h-px mb-3 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>

          {/* Academics Rating */}
          <div className="mb-3">
            <p className={`text-xs font-semibold mb-1 text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Academics
            </p>
            <div className="flex items-center justify-center gap-1">
              {reviewCount > 0 ? (
                <StarRating rating={academicsRating} size="sm" useGradient={true} />
              ) : (
                <StarRating rating={0} size="sm" />
              )}
            </div>
          </div>

          {/* Divider */}
          <div className={`h-px mb-3 ${theme === 'dark' ? 'bg-slate-700' : 'bg-gray-200'}`}></div>

          {/* Student Experience Rating */}
          <div>
            <p className={`text-xs font-semibold mb-1 text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Student Experience
            </p>
            <div className="flex items-center justify-center gap-1">
              {reviewCount > 0 ? (
                <StarRating rating={studentExperienceRating} size="sm" useGradient={true} />
              ) : (
                <StarRating rating={0} size="sm" />
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
