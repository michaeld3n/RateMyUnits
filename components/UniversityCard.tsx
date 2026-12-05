'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useTheme } from '@/contexts/ThemeContext';

interface UniversityCardProps {
  slug: string;
  name: string;
  location: string;
  established: string;
  students: string;
  unitCount: number;
  degreeCount: number;
  imageUrl: string;
  country: string;
}

export default function UniversityCard({
  slug,
  name,
  location,
  established,
  students,
  unitCount,
  degreeCount,
  imageUrl,
  country
}: UniversityCardProps) {
  const { theme } = useTheme();

  return (
    <Link
      href={`/university/${slug}`}
      className={`group block overflow-hidden rounded-2xl transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${
        theme === 'dark'
          ? 'bg-slate-800 border-2 border-slate-700 hover:border-blue-500'
          : 'bg-white border-2 border-gray-200 hover:border-blue-500'
      }`}
    >
      {/* Image Section */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-600 to-purple-600">
        <div className="absolute inset-0 bg-black/20" />
        {imageUrl && (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className={`relative w-32 h-32 rounded-2xl overflow-hidden shadow-2xl ring-4 ${
              theme === 'dark' ? 'ring-slate-700' : 'ring-white'
            }`}>
              <Image
                src={imageUrl}
                alt={`${name} logo`}
                fill
                sizes="128px"
                className="object-cover"
              />
            </div>
          </div>
        )}
        
        {/* Country Badge */}
        <div className="absolute top-4 right-4">
          <div className={`px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md ${
            theme === 'dark'
              ? 'bg-white/20 text-white'
              : 'bg-white/90 text-gray-800'
          }`}>
            {country === 'Australia' ? '🇦🇺' : '🇳🇿'} {country}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6">
        {/* University Name */}
        <h2 className={`text-2xl font-bold mb-3 group-hover:text-blue-600 transition-colors ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          {name}
        </h2>

        {/* Location & Established */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1.5">
            <span className="text-lg">📍</span>
            <span className={`text-sm font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              {location}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-lg">🏛️</span>
            <span className={`text-sm font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Est. {established}
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className={`grid grid-cols-3 gap-3 p-4 rounded-xl ${
          theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'
        }`}>
          <div className="text-center">
            <div className="text-xl mb-1">👥</div>
            <div className={`text-xl font-bold ${
              theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
            }`}>
              {students}
            </div>
            <div className={`text-xs ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Students
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-xl mb-1">📚</div>
            <div className={`text-xl font-bold ${
              theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
            }`}>
              {unitCount}
            </div>
            <div className={`text-xs ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Units
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-xl mb-1">🎓</div>
            <div className={`text-xl font-bold ${
              theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
            }`}>
              {degreeCount}
            </div>
            <div className={`text-xs ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Majors/Subjects
            </div>
          </div>
        </div>

        {/* View Button */}
        <div className="mt-4">
          <div className={`w-full py-2.5 px-4 rounded-lg text-center font-semibold transition-all ${
            theme === 'dark'
              ? 'bg-blue-600 text-white group-hover:bg-blue-700'
              : 'bg-blue-600 text-white group-hover:bg-blue-700'
          }`}>
            View University →
          </div>
        </div>
      </div>
    </Link>
  );
}
