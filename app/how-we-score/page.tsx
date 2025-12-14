'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useTheme } from '@/contexts/ThemeContext';
import { useBackground } from '@/contexts/BackgroundContext';

export default function HowWeScorePage() {
  const { theme } = useTheme();
  const { currentImageIndex, backgroundImages, backgroundEnabled } = useBackground();

  const academicCategories = [
    {
      name: "Lecturer",
      icon: "👨‍🏫",
      description: "How effective was the lecturer?"
    },
    {
      name: "Difficulty of Unit",
      icon: "🎯",
      description: "How challenging was the content?"
    },
    {
      name: "Workload",
      icon: "📊",
      description: "How heavy was the workload?"
    },
    {
      name: "Ease of Grading",
      icon: "⚖️",
      description: "How fair and transparent was the grading?"
    },
    {
      name: "Teaching Quality",
      icon: "📚",
      description: "How well was the material taught?"
    },
    {
      name: "Support Availability",
      icon: "🤝",
      description: "How accessible was help when needed?"
    }
  ];

  const studentExperienceCategories = [
    {
      name: "Enjoyment",
      icon: "😊",
      description: "How enjoyable was this unit?"
    },
    {
      name: "Stress Levels",
      icon: "😰",
      description: "How stressful was this unit?"
    },
    {
      name: "Value for Effort",
      icon: "💎",
      description: "Was the effort worth the reward?"
    },
    {
      name: "Career Relevance",
      icon: "💼",
      description: "How useful is this unit in real-world applications?"
    },
    {
      name: "Learning Value",
      icon: "🧠",
      description: "How much did you learn from this unit?"
    },
    {
      name: "Overall Satisfaction",
      icon: "✨",
      description: "How satisfied were you overall?"
    }
  ];

  return (
    <>
      <Header />
      <main className={`min-h-screen flex-1 pt-16 md:pt-28 pb-6 md:pb-16 px-2 md:px-6 relative overflow-hidden ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        {/* Hero Background Images - REMOVED */}
        
        <div className="relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-3 md:mb-12">
            <h1 className={`text-lg md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-1 md:mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              How We Score Units
            </h1>
            <p className={`text-[10px] md:text-sm lg:text-base xl:text-lg max-w-3xl mx-auto px-2 leading-tight md:leading-normal ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Our scoring system is designed to give you a comprehensive, honest view of each unit based on real student experiences.
            </p>
          </div>

          {/* How It Works */}
          <div className={`rounded-lg md:rounded-xl p-2.5 md:p-6 lg:p-8 mb-3 md:mb-12 border-2 ${
            theme === 'dark'
              ? 'bg-slate-800/50 border-slate-700'
              : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center gap-1.5 md:gap-3 mb-2 md:mb-4">
              <span className="text-base md:text-2xl lg:text-3xl">⭐</span>
              <h2 className={`text-xs md:text-lg lg:text-xl xl:text-2xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                The Basics
              </h2>
            </div>
            <div className={`space-y-1.5 md:space-y-4 text-[10px] md:text-sm lg:text-base leading-tight md:leading-normal ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              <p>
                Each review consists of <strong>twelve individual ratings</strong> across different categories. 
                All ratings use a 1-5 star scale, where:
              </p>
              <ul className="list-disc list-inside space-y-1 md:space-y-2 ml-2 md:ml-4">
                <li><strong>1 star</strong> = Poor</li>
                <li><strong>2 stars</strong> = Below Average</li>
                <li><strong>3 stars</strong> = Average</li>
                <li><strong>4 stars</strong> = Good</li>
                <li><strong>5 stars</strong> = Excellent</li>
              </ul>
              <p className="pt-1 md:pt-2">
                These twelve ratings are then <strong>aggregated to create an overall score</strong> for the unit.
              </p>
            </div>
          </div>

          {/* Twelve Categories */}
          <div className="mb-6 md:mb-12">
            <h2 className={`text-xl md:text-2xl lg:text-3xl font-bold mb-4 md:mb-6 text-center ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              The Twelve Categories
            </h2>
            
            {/* Academics Section */}
            <div className={`p-4 md:p-6 rounded-lg md:rounded-xl mb-4 md:mb-6 border-2 ${
              theme === 'dark'
                ? 'bg-slate-800/50 border-slate-700'
                : 'bg-white border-gray-200'
            }`}>
              <h3 className={`text-base md:text-lg lg:text-xl xl:text-2xl font-bold mb-3 md:mb-4 ${
                theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
              }`}>
                Academics (6 categories)
              </h3>
              <div className="grid md:grid-cols-2 gap-3 md:gap-6">
                {academicCategories.map((category, index) => (
                  <div
                    key={index}
                    className={`p-3 md:p-4 lg:p-6 rounded-lg md:rounded-xl border-2 transition-all hover:shadow-lg ${
                      theme === 'dark'
                        ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
                        : 'bg-gray-50 border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-start gap-2 md:gap-4">
                      <span className="text-2xl md:text-3xl lg:text-4xl flex-shrink-0">{category.icon}</span>
                      <div>
                        <h4 className={`text-sm md:text-base lg:text-lg font-bold mb-1 md:mb-2 ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {category.name}
                        </h4>
                        <p className={`text-xs md:text-sm ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          {category.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Student Experience Section */}
            <div className={`p-4 md:p-6 rounded-lg md:rounded-xl border-2 ${
              theme === 'dark'
                ? 'bg-slate-800/50 border-slate-700'
                : 'bg-white border-gray-200'
            }`}>
              <h3 className={`text-base md:text-lg lg:text-xl xl:text-2xl font-bold mb-3 md:mb-4 ${
                theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
              }`}>
                Student Experience (6 categories)
              </h3>
              <div className="grid md:grid-cols-2 gap-3 md:gap-6">
                {studentExperienceCategories.map((category, index) => (
                  <div
                    key={index}
                    className={`p-3 md:p-4 lg:p-6 rounded-lg md:rounded-xl border-2 transition-all hover:shadow-lg ${
                      theme === 'dark'
                        ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
                        : 'bg-gray-50 border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-4xl flex-shrink-0">{category.icon}</span>
                      <div>
                        <h4 className={`text-lg font-bold mb-2 ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {category.name}
                        </h4>
                        <p className={`text-sm ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          {category.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Overall Score */}
          <div className={`rounded-xl p-8 mb-12 border-2 ${
            theme === 'dark'
              ? 'bg-gradient-to-br from-blue-900/30 to-purple-900/30 border-blue-600'
              : 'bg-gradient-to-br from-blue-50 to-purple-50 border-blue-300'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🎖️</span>
              <h2 className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-blue-200' : 'text-blue-900'
              }`}>
                Overall Score
              </h2>
            </div>
            <p className={`${
              theme === 'dark' ? 'text-blue-100' : 'text-blue-800'
            }`}>
              The overall score is <strong>automatically calculated</strong> by aggregating the twelve category ratings. 
              This provides a comprehensive, data-driven assessment of the unit based on multiple dimensions of the 
              student experience, rather than a single subjective rating. The aggregation ensures that all aspects 
              of the unit are fairly represented in the final score.
            </p>
          </div>

          {/* How Scores Are Calculated */}
          <div className={`rounded-xl p-8 mb-12 border-2 ${
            theme === 'dark'
              ? 'bg-slate-800/50 border-slate-700'
              : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">📐</span>
              <h2 className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Unit Score Calculation
              </h2>
            </div>
            <div className={`space-y-4 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              <p>
                Each unit&apos;s displayed scores are <strong>simple averages</strong> of all approved reviews:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Each category score = average of that category across all approved reviews</li>
                <li>Overall score = average of all the aggregated scores from approved reviews</li>
                <li>Only reviews that have passed moderation are included in the averages</li>
              </ul>
              <p className="pt-2">
                <strong>Example:</strong> If a unit has 10 approved reviews with workload ratings of 
                [3, 4, 2, 4, 3, 5, 3, 4, 3, 4], the displayed workload score would be 3.5 stars.
              </p>
            </div>
          </div>

          {/* Moderation & Quality */}
          <div className={`rounded-xl p-8 mb-12 border-2 ${
            theme === 'dark'
              ? 'bg-green-900/20 border-green-600'
              : 'bg-green-50 border-green-300'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">✅</span>
              <h2 className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-green-200' : 'text-green-900'
              }`}>
                Review Moderation
              </h2>
            </div>
            <p className={`${
              theme === 'dark' ? 'text-green-100' : 'text-green-800'
            }`}>
              All reviews are moderated before publication to ensure they follow our community guidelines. 
              We check for spam, inappropriate content, and adherence to our standards. This ensures that 
              only genuine, helpful reviews contribute to unit scores.
            </p>
          </div>
        </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
