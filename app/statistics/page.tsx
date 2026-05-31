'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useTheme } from '@/contexts/ThemeContext';
import { allUniversities, allUnits } from '@/lib/units-data';
import { usydDegrees, usydMajorsByDegree } from '@/lib/data/usyd-units';
import { uoaDegrees, uoaMajorsByDegree } from '@/lib/data/uoa-units';
import { unswDegrees, unswMajorsByDegree } from '@/lib/data/unsw-units';
import { uwaDegrees, uwaMajorsByDegree } from '@/lib/data/uwa-units';

export default function StatisticsPage() {
  const { theme } = useTheme();
  const [totalReviews, setTotalReviews] = useState(0);
  const [universityReviews, setUniversityReviews] = useState<Record<string, number>>({});
  const [totalResources, setTotalResources] = useState(0);
  const [universityResources, setUniversityResources] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Calculate total degrees
  const totalDegrees = Object.keys(usydDegrees).length + 
                       Object.keys(uoaDegrees).length + 
                       Object.keys(unswDegrees).length +
                       Object.keys(uwaDegrees).length;

  // Calculate total majors
  const totalMajors = Object.values(usydMajorsByDegree).flat().length +
                      Object.values(uoaMajorsByDegree).flat().length +
                      Object.values(unswMajorsByDegree).flat().length +
                      Object.values(uwaMajorsByDegree).flat().length;

  // University breakdown data
  const universityBreakdown = [
    {
      name: 'University of Sydney',
      slug: 'usyd',
      degrees: Object.keys(usydDegrees).length,
      majors: Object.values(usydMajorsByDegree).flat().length,
      units: allUnits.filter(u => u.universitySlug === 'usyd').length,
    },
    {
      name: 'University of Auckland',
      slug: 'uoa',
      degrees: Object.keys(uoaDegrees).length,
      majors: Object.values(uoaMajorsByDegree).flat().length,
      units: allUnits.filter(u => u.universitySlug === 'uoa').length,
    },
    {
      name: 'University of New South Wales',
      slug: 'unsw',
      degrees: Object.keys(unswDegrees).length,
      majors: Object.values(unswMajorsByDegree).flat().length,
      units: allUnits.filter(u => u.universitySlug === 'unsw').length,
    },
    {
      name: 'University of Western Australia',
      slug: 'uwa',
      degrees: Object.keys(uwaDegrees).length,
      majors: Object.values(uwaMajorsByDegree).flat().length,
      units: allUnits.filter(u => u.universitySlug === 'uwa').length,
    },
  ];

  // Fetch total reviews, per-university reviews, and resource stats
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        // Fetch total reviews and total resources in parallel
        const [totalResponse, totalResourcesResponse] = await Promise.all([
          fetch('/api/reviews/stats/total'),
          fetch('/api/resources/stats/total'),
        ]);
        if (totalResponse.ok) {
          const totalData = await totalResponse.json();
          setTotalReviews(totalData.total || 0);
        }
        if (totalResourcesResponse.ok) {
          const totalResData = await totalResourcesResponse.json();
          setTotalResources(totalResData.total || 0);
        }

        // Fetch reviews and resources per university in parallel
        const reviewsByUni: Record<string, number> = {};
        const resourcesByUni: Record<string, number> = {};
        await Promise.all(universityBreakdown.map(async (uni) => {
          const [reviewRes, resourceRes] = await Promise.all([
            fetch(`/api/reviews/stats/university?slug=${uni.slug}`),
            fetch(`/api/resources/stats/university?slug=${uni.slug}`),
          ]);
          if (reviewRes.ok) {
            const d = await reviewRes.json();
            reviewsByUni[uni.slug] = d.total || 0;
          }
          if (resourceRes.ok) {
            const d = await resourceRes.json();
            resourcesByUni[uni.slug] = (d.testResources || 0) + (d.studyResources || 0);
          }
        }));
        setUniversityReviews(reviewsByUni);
        setUniversityResources(resourcesByUni);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReviews();
  }, []);

  const stats = [
    {
      label: 'Universities',
      value: allUniversities.length,
      icon: '🏛️',
      description: 'Institutions covered across Australia & New Zealand',
      color: theme === 'dark' ? 'from-blue-600 to-blue-700' : 'from-blue-500 to-blue-600'
    },
    {
      label: 'Degrees',
      value: totalDegrees,
      icon: '🎓',
      description: 'Academic programs and faculties',
      color: theme === 'dark' ? 'from-purple-600 to-purple-700' : 'from-purple-500 to-purple-600'
    },
    {
      label: 'Majors',
      value: totalMajors,
      icon: '📚',
      description: 'Specializations and areas of study',
      color: theme === 'dark' ? 'from-teal-600 to-teal-700' : 'from-teal-500 to-teal-600'
    },
    {
      label: 'Units',
      value: allUnits.length,
      icon: '📖',
      description: 'Individual courses and subjects',
      color: theme === 'dark' ? 'from-indigo-600 to-indigo-700' : 'from-indigo-500 to-indigo-600'
    },
    {
      label: 'Reviews Approved',
      value: isLoading ? '...' : totalReviews,
      icon: '✍️',
      description: 'Student reviews published on the platform',
      color: theme === 'dark' ? 'from-green-600 to-green-700' : 'from-green-500 to-green-600'
    },
    {
      label: 'Resources Shared',
      value: isLoading ? '...' : totalResources,
      icon: '📂',
      description: 'Free study resources uploaded by students',
      color: theme === 'dark' ? 'from-emerald-600 to-emerald-700' : 'from-emerald-500 to-emerald-600'
    }
  ];

  return (
    <div className={`min-h-screen relative ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900' 
        : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'
    }`}>
      <Header />
      <main className="flex-1 pt-16 md:pt-28 pb-6 md:pb-16 px-2 md:px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-4 md:mb-12">
            <h1 className={`text-lg md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-1 md:mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              📊 Platform <span className="text-blue-600">Statistics</span>
            </h1>
            <p className={`text-sm md:text-sm lg:text-lg px-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Real-time insights into our growing community
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-6 mb-4 md:mb-12">
            {stats.map((stat, index) => (
              <div
                key={index}
                className={`rounded-lg md:rounded-2xl p-2.5 md:p-6 lg:p-8 shadow-lg md:shadow-xl transition-all duration-300 hover:scale-105 ${
                  theme === 'dark'
                    ? 'bg-slate-900 border border-slate-800'
                    : 'bg-white border border-gray-200'
                }`}
              >
                <div className="flex items-center gap-1.5 md:gap-4 mb-1 md:mb-4">
                  <div className={`text-xl md:text-3xl lg:text-4xl xl:text-5xl p-1.5 md:p-3 lg:p-4 rounded-md md:rounded-xl bg-gradient-to-br ${stat.color}`}>
                    {stat.icon}
                  </div>
                  <div className="flex-1">
                    <div className={`text-lg md:text-2xl lg:text-3xl xl:text-4xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                      {stat.value.toLocaleString()}
                    </div>
                    <div className={`text-sm md:text-sm lg:text-base xl:text-lg font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      {stat.label}
                    </div>
                  </div>
                </div>
                <p className={`text-xs md:text-xs lg:text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {stat.description}
                </p>
              </div>
            ))}
          </div>

          {/* University Breakdown Table */}
          <div className={`rounded-lg md:rounded-2xl overflow-hidden ${
            theme === 'dark'
              ? 'bg-slate-900 border border-slate-800'
              : 'bg-white border border-gray-200'
          }`}>
            <div className="p-2 md:p-6 lg:p-8">
              <h2 className={`text-sm md:text-xl lg:text-2xl font-bold mb-2 md:mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                University Breakdown
              </h2>
              
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className={`border-b-2 ${theme === 'dark' ? 'border-slate-700' : 'border-gray-200'}`}>
                      <th className={`text-left py-4 px-4 font-bold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        University
                      </th>
                      <th className={`text-center py-4 px-4 font-bold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Degrees
                      </th>
                      <th className={`text-center py-4 px-4 font-bold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Majors
                      </th>
                      <th className={`text-center py-4 px-4 font-bold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Units
                      </th>
                      <th className={`text-center py-4 px-4 font-bold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Reviews
                      </th>
                      <th className={`text-center py-4 px-4 font-bold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Resources
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {universityBreakdown.map((uni, index) => (
                      <tr 
                        key={uni.slug}
                        className={`border-b ${
                          theme === 'dark' ? 'border-slate-800' : 'border-gray-100'
                        } hover:${theme === 'dark' ? 'bg-slate-800' : 'bg-gray-50'} transition-colors`}
                      >
                        <td className={`py-4 px-4 font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          <Link 
                            href={`/university/${uni.slug}`}
                            className="hover:underline hover:text-blue-600 transition-colors"
                          >
                            {uni.name}
                          </Link>
                        </td>
                        <td className={`py-4 px-4 text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {uni.degrees}
                        </td>
                        <td className={`py-4 px-4 text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {uni.majors}
                        </td>
                        <td className={`py-4 px-4 text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {uni.units}
                        </td>
                        <td className={`py-4 px-4 text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {isLoading ? '...' : (universityReviews[uni.slug] || 0).toLocaleString()}
                        </td>
                        <td className={`py-4 px-4 text-center ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {isLoading ? '...' : (universityResources[uni.slug] || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-2">
                {universityBreakdown.map((uni) => (
                  <div 
                    key={uni.slug}
                    className={`rounded-lg p-2.5 ${
                      theme === 'dark' ? 'bg-slate-800' : 'bg-gray-50'
                    }`}
                  >
                    <Link href={`/university/${uni.slug}`}>
                      <h3 className={`font-bold mb-2 text-xs ${theme === 'dark' ? 'text-white' : 'text-gray-900'} hover:underline hover:text-blue-600 transition-colors`}>
                        {uni.name}
                      </h3>
                    </Link>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className={`text-xs mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          Degrees
                        </div>
                        <div className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                          {uni.degrees}
                        </div>
                      </div>
                      <div>
                        <div className={`text-xs mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          Majors
                        </div>
                        <div className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                          {uni.majors}
                        </div>
                      </div>
                      <div>
                        <div className={`text-xs mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          Units
                        </div>
                        <div className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                          {uni.units}
                        </div>
                      </div>
                      <div>
                        <div className={`text-xs mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          Reviews
                        </div>
                        <div className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                          {isLoading ? '...' : (universityReviews[uni.slug] || 0).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className={`text-xs mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          Resources
                        </div>
                        <div className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                          {isLoading ? '...' : (universityResources[uni.slug] || 0).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className={`mt-8 rounded-2xl p-8 text-center ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-blue-900 to-purple-900 border border-blue-800'
              : 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200'
          }`}>
            <h3 className={`text-2xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Help Us Grow These Numbers!
            </h3>
            <p className={`mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              Your reviews and feedback help thousands of students make informed decisions about their education.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <a
                href="/universities"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
              >
                Leave a Review
              </a>
              <a
                href="/contact"
                className={`px-6 py-3 font-semibold rounded-lg transition-colors ${
                  theme === 'dark'
                    ? 'bg-slate-800 hover:bg-slate-700 text-white border-2 border-slate-700'
                    : 'bg-white hover:bg-gray-50 text-gray-900 border-2 border-gray-300'
                }`}
              >
                Suggest a University
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
