'use client';
import {useAccount} from '@/contexts/AccountContext';
import {studentAuth as supabase} from '@/lib/student-auth';



import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { useState, useEffect } from 'react';
import type { Unit } from '@/lib/units-data';

const universities: Record<string, { name: string }> = {
  usyd: { name: 'University of Sydney' },
  uoa: { name: 'University of Auckland' },
  unsw: { name: 'University of New South Wales' },
  uwa: { name: 'University of Western Australia' }
};

interface RatingState {
  // Academic ratings (6)
  instructional_clarity: number;
  difficulty: number;
  workload: number;
  assessment_fairness: number;
  content_clarity: number;
  support_access: number;
  // Student Experience ratings (6)
  enjoyment: number;
  stress: number;
  value_for_effort: number;
  career_relevance: number;
  learning_value: number;
  satisfaction: number;
}

// The server page looks up this one unit and passes it in, so the browser never
// downloads the full unit catalogue.
// Outside the form component so React keeps the same element between renders:
// keyboard focus and hover survive each rating change.
function StarRating({
category,
label,
description,
value,
onRate,
theme,
}: {
category: string;
label: string;
description: string;
value: number;
onRate: (value: number) => void;
theme: string;
}) {
  const [localHover, setLocalHover] = useState<number | null>(null);
  const displayRating = localHover !== null ? localHover : value;

  const handleStarClick = (e: React.MouseEvent, starValue: number) => {
    e.preventDefault();
    e.stopPropagation();
    onRate(starValue);
    setLocalHover(null); // Clear hover after click
  };

  return (
    <div className="mb-3 md:mb-6">
      <div className="mb-1 md:mb-2">
        <div className={`text-sm md:text-lg font-bold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
          {label}
        </div>
        <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          {description}
        </div>
      </div>
      <div 
        className="flex gap-0.5 md:gap-1 items-center rating-stars"
        onMouseLeave={() => setLocalHover(null)}
        role="slider"
        id={`rating-${category}`}
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={value}
        aria-valuetext={value > 0 ? `${(value * 2).toFixed(0)} out of 10` : 'Not rated'}
        onKeyDown={(e) => {
          // Arrow keys move half a star; Home and End jump to the ends.
          const now = value;
          const next =
            e.key === 'ArrowRight' || e.key === 'ArrowUp' ? Math.min(5, now + 0.5)
            : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? Math.max(0.5, now - 0.5)
            : e.key === 'Home' ? 0.5
            : e.key === 'End' ? 5
            : null;
          if (next === null) return;
          e.preventDefault();
          onRate(next);
        }}
      >
        {[1, 2, 3, 4, 5].map((starIndex) => (
          <div
            key={starIndex}
            className="relative inline-block w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10"
          >
            {/* Background star (empty) */}
            <svg
              className={`absolute inset-0 w-full h-full ${
                theme === 'dark' ? 'text-gray-600' : 'text-gray-300'
              } md:text-current`}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>

            {/* Filled star overlay */}
            <svg
              className="absolute inset-0 w-full h-full text-yellow-500 pointer-events-none transition-all duration-100 md:text-yellow-500"
              fill="currentColor"
              viewBox="0 0 24 24"
              style={{
                clipPath: displayRating >= starIndex 
                  ? 'inset(0 0 0 0)' 
                  : displayRating >= starIndex - 0.5 
                  ? 'inset(0 50% 0 0)' 
                  : 'inset(0 100% 0 0)'
              }}
            >
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>

            {/* Left half clickable area (for half star) */}
            <button
              type="button"
              onClick={(e) => handleStarClick(e, starIndex - 0.5)}
              onMouseEnter={() => setLocalHover(starIndex - 0.5)}
              onMouseDown={(e) => e.preventDefault()}
              className="absolute left-0 top-0 w-1/2 h-full cursor-pointer z-10"
              aria-label={`${label}: ${starIndex - 0.5} of 5 stars`}
              tabIndex={-1}
            />

            {/* Right half clickable area (for full star) */}
            <button
              type="button"
              onClick={(e) => handleStarClick(e, starIndex)}
              onMouseEnter={() => setLocalHover(starIndex)}
              onMouseDown={(e) => e.preventDefault()}
              className="absolute right-0 top-0 w-1/2 h-full cursor-pointer z-10"
              aria-label={`${label}: ${starIndex} of 5 stars`}
              tabIndex={-1}
            />
          </div>
        ))}
        <span className={`ml-1 text-xs md:text-sm font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          {value > 0 ? `${(value * 2).toFixed(0)}/10` : 'Not rated'}
        </span>
      </div>
    </div>
  );
}

export default function ReviewPageClient({ unit: unit_ }: { unit: Unit }) {
  const params = useParams();
  const router = useRouter();
  const { theme } = useTheme();
  const slug = params.university as string;
  const unitId = params.unit as string;
  
  // Get unit data dynamically from units-data.ts
  const unitData = unit_;
  const university = universities[slug];
  
  // Create unit object in the expected format
  const unit = unitData ? { code: unitData.code, name: unitData.name, displayCode: unitData.displayCode } : null;

  const [ratings, setRatings] = useState<RatingState>({
    // Academic ratings (6)
    instructional_clarity: 0,
    difficulty: 0,
    workload: 0,
    assessment_fairness: 0,
    content_clarity: 0,
    support_access: 0,
    // Student Experience ratings (6)
    enjoyment: 0,
    stress: 0,
    value_for_effort: 0,
    career_relevance: 0,
    learning_value: 0,
    satisfaction: 0
  });

  const [hoveredRatings, setHoveredRatings] = useState<Partial<RatingState>>({});
  const [reviewText, setReviewText] = useState('');
  const [semester, setSemester] = useState('');
  const [year, setYear] = useState('');
  const [studyTips, setStudyTips] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [guidelinesAccepted, setGuidelinesAccepted] = useState(false);
  
  // Verification states
  const [verificationType, setVerificationType] = useState<'photo' | 'skip' | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  
  // Name preference state
  const {session,profile}=useAccount();
  const [guestName,setGuestName]=useState('');
  const displayName=profile?.username || guestName;
  const [useAnonymous, setUseAnonymous] = useState(false);
  
  // Email copy preferences
  const [sendEmailCopy, setSendEmailCopy] = useState(false);
  // Optional section: neither answer is preselected, so it isn't ticked off untouched.
  const [emailCopyChosen, setEmailCopyChosen] = useState(false);
  const [copyEmail, setCopyEmail] = useState('');
  const [fileError, setFileError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [gradeReceived, setGradeReceived] = useState('');

  // Debug: Log whenever ratings change - MUST be before early return
  useEffect(() => {
    console.log('Current ratings state:', ratings);
  }, [ratings]);

  // Early return if unit not found - AFTER all hooks are declared
  if (!unit) {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
        <main className="unit-scope pt-28 pb-16">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h1 className={`text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Unit Not Found</h1>
            <Link href={`/university/${slug}`} className="text-blue-600 hover:text-blue-700 mt-4 inline-block">
              ← Back to University
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const handleRatingClick = (category: keyof RatingState, value: number) => {
    console.log(`Rating clicked - Category: ${category}, Value: ${value}, Display: ${(value * 2).toFixed(0)}/10`);
    
    // Update ratings immediately
    setRatings(prev => {
      const updated = { ...prev, [category]: value };
      console.log('Updated ratings:', updated);
      return updated;
    });
    
    // Clear hover state for this category
    setHoveredRatings(prev => {
      const newState = { ...prev };
      delete newState[category];
      return newState;
    });
  };

  const handleRatingHover = (category: keyof RatingState, value: number | null) => {
    setHoveredRatings(prev => ({ ...prev, [category]: value ?? undefined }));
  };

  // Generate unique 10-digit review code (always starts with 1-9, never 0)
  const generateReviewCode = () => {
    // Start from 1000000000 to ensure 10 digits that don't start with 0
    const baseNumber = 1000000000;
    const timestamp = Date.now() % 900000000; // Get last 9 digits of timestamp
    const random = Math.floor(Math.random() * 100000000); // Random 0-99999999
    const code = baseNumber + (timestamp + random) % 900000000; // Keep in range 1000000000-1899999999
    return code.toString();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      // Generate unique 10-digit review code
      const reviewCode = generateReviewCode();
      
      // Calculate overall rating as average of all 12 dimensions
      const allDimensionRatings = [
        ratings.instructional_clarity,
        ratings.difficulty,
        ratings.workload,
        ratings.assessment_fairness,
        ratings.content_clarity,
        ratings.support_access,
        ratings.enjoyment,
        ratings.stress,
        ratings.value_for_effort,
        ratings.career_relevance,
        ratings.learning_value,
        ratings.satisfaction
      ];
      const overallRating = allDimensionRatings.reduce((sum, rating) => sum + rating, 0) / 12;

      // Prepare review data matching API expectations
      const reviewData = {
        unitId,
        unitCode: unit.code,
        unitName: unit.name,
        universitySlug: slug,
        
        // Reference code for the confirmation and email copy
        reviewCode: reviewCode,
        
        // Ratings object
        ratings: {
          overall: parseFloat(overallRating.toFixed(1)),
          instructional_clarity: parseFloat(ratings.instructional_clarity.toFixed(1)),
          difficulty: parseFloat(ratings.difficulty.toFixed(1)),
          workload: parseFloat(ratings.workload.toFixed(1)),
          assessment_fairness: parseFloat(ratings.assessment_fairness.toFixed(1)),
          content_clarity: parseFloat(ratings.content_clarity.toFixed(1)),
          support_access: parseFloat(ratings.support_access.toFixed(1)),
          enjoyment: parseFloat(ratings.enjoyment.toFixed(1)),
          stress: parseFloat(ratings.stress.toFixed(1)),
          value_for_effort: parseFloat(ratings.value_for_effort.toFixed(1)),
          career_relevance: parseFloat(ratings.career_relevance.toFixed(1)),
          learning_value: parseFloat(ratings.learning_value.toFixed(1)),
          satisfaction: parseFloat(ratings.satisfaction.toFixed(1))
        },
        
        // Review content
        reviewText: reviewText || '',
        studyTips: studyTips || '',
        gradeReceived: parseGradeInput(gradeReceived) || undefined,
        
        // Semester/Year
        semester,
        year: parseInt(year),
        
        // Verification
        verificationType: verificationType!,
        photoFile: photoFile ? await convertFileToBase64(photoFile) : undefined,
        
        // Display name
        displayName: useAnonymous ? 'Anonymous Student' : displayName,
        isAnonymous: useAnonymous,

        // The server emails the copy after saving the review
        emailCopyTo: sendEmailCopy ? copyEmail.trim() || undefined : undefined
      };

      console.log('Submitting review to API:', reviewData);

      // Submit to API
      const token=(await supabase?.auth.getSession())?.data.session?.access_token;
      if(session && !token)throw new Error('Your session expired. Sign in again before submitting.');
      const response = await fetch('/api/reviews/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? {Authorization: 'Bearer '+token} : {}) },
        body: JSON.stringify(reviewData)
      });

      if (!response.ok) {
        let error;
        try {
          error = await response.json();
        } catch (parseError) {
          error = { error: 'Failed to parse error response' };
        }
        console.error('❌ API Error Response:', error);
        console.error('📊 Response Status:', response.status);
        console.error('📝 Response Status Text:', response.statusText);
        
        const errorMessage = error.error || error.message || error.details || 
                           `Failed to submit review (Status: ${response.status})`;
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('Review submitted successfully:', result);


      // Tell the thank-you page whether the email copy went out.
      try {
        sessionStorage.setItem('rmu-review-copy', sendEmailCopy ? (result.emailSent ? 'sent' : 'failed') : 'none');
      } catch {}
      router.push('/review-submitted');
    } catch (error) {
      console.error('Error submitting review:', error);
      setSubmitError(error instanceof Error ? error.message : 'Your review could not be sent. Please try again.');
      setIsSubmitting(false);
    }
  };

  // Parse grade input: accepts 0-100 number or grade words
  const parseGradeInput = (input: string): string | null => {
    const trimmed = input.trim();
    if (!trimmed) return null;
    const lower = trimmed.toLowerCase();
    if (lower === 'f' || lower === 'fail' || lower === 'failed') return 'Fail';
    if (lower === 'p' || lower === 'pass' || lower === 'passed') return 'Pass';
    if (lower === 'c' || lower === 'cr' || lower === 'credit') return 'Credit';
    if (lower === 'd' || lower === 'distinction') return 'Distinction';
    if (lower === 'hd' || lower === 'high distinction' || lower === 'high-distinction') return 'High Distinction';
    const num = parseFloat(trimmed);
    if (!isNaN(num) && num >= 0 && num <= 100) return String(Math.round(num));
    return null;
  };

  // Helper function to convert file to base64
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const isFormValid = () => {
    // All 12 dimension ratings must be filled
    const allDimensionRatings = [
      'instructional_clarity',
      'difficulty',
      'workload',
      'assessment_fairness',
      'content_clarity',
      'support_access',
      'enjoyment',
      'stress',
      'value_for_effort',
      'career_relevance',
      'learning_value',
      'satisfaction'
    ] as const;
    
    const allDimensionsFilled = allDimensionRatings.every(key => ratings[key] > 0);
    
    const isVerificationComplete = 
      (verificationType === 'photo' && photoFile !== null) || 
      verificationType === 'skip';
    const hasValidName = useAnonymous || displayName.trim() !== '';
    const hasSemesterYear = semester !== '' && year !== '';
    
    return allDimensionsFilled && isVerificationComplete && hasValidName && hasSemesterYear && guidelinesAccepted;
  };

  // Helper functions to check if each section is complete
  const isVerificationSectionComplete = () => {
    return (verificationType === 'photo' && photoFile !== null) || 
           verificationType === 'skip';
  };

  const isNameSectionComplete = () => {
    return useAnonymous || displayName.trim() !== '';
  };

  const isDimensionRatingsComplete = () => {
    // All 12 ratings must be filled
    const allDimensionRatings = [
      'instructional_clarity',
      'difficulty',
      'workload',
      'assessment_fairness',
      'content_clarity',
      'support_access',
      'enjoyment',
      'stress',
      'value_for_effort',
      'career_relevance',
      'learning_value',
      'satisfaction'
    ] as const;
    return allDimensionRatings.every(key => ratings[key] > 0);
  };

  const isSemesterYearComplete = () => {
    return semester !== '' && year !== '';
  };

  const isGuidelinesComplete = () => {
    return guidelinesAccepted;
  };

  const isEmailCopyComplete = () => {
    // Complete if they chose "no" OR if they chose "yes" and provided an email
    return emailCopyChosen && (!sendEmailCopy || copyEmail.trim() !== '');
  };

  const getFilledDimensionsCount = () => {
    const allDimensionRatings = [
      'instructional_clarity',
      'difficulty',
      'workload',
      'assessment_fairness',
      'content_clarity',
      'support_access',
      'enjoyment',
      'stress',
      'value_for_effort',
      'career_relevance',
      'learning_value',
      'satisfaction'
    ] as const;
    
    return allDimensionRatings.filter(key => ratings[key] > 0).length;
  };

  // Calculate current overall rating from filled ratings
  const calculateCurrentOverallRating = () => {
    const allDimensionRatings = [
      ratings.instructional_clarity,
      ratings.difficulty,
      ratings.workload,
      ratings.assessment_fairness,
      ratings.content_clarity,
      ratings.support_access,
      ratings.enjoyment,
      ratings.stress,
      ratings.value_for_effort,
      ratings.career_relevance,
      ratings.learning_value,
      ratings.satisfaction
    ];
    
    const filledRatings = allDimensionRatings.filter(r => r > 0);
    if (filledRatings.length === 0) return 0;
    
    return filledRatings.reduce((sum, rating) => sum + rating, 0) / filledRatings.length;
  };

  // Get color based on rating using smooth gradient (0-10 scale)
  const getRatingColor = (rating: number) => {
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

  // Get color scheme based on rating (0-5 scale, converted to 0-10 display)
  const getRatingColorScheme = (rating: number) => {
    const displayRating = rating * 2; // Convert to 0-10 scale
    const colorRgb = getRatingColor(displayRating);
    
    if (displayRating > 0) {
      // Convert RGB to lighter background using alpha
      const rgbMatch = colorRgb.match(/rgb\((\d+), (\d+), (\d+)\)/);
      const r = rgbMatch ? rgbMatch[1] : '128';
      const g = rgbMatch ? rgbMatch[2] : '128';
      const b = rgbMatch ? rgbMatch[3] : '0';
      
      return {
        bgStyle: theme === 'dark' 
          ? { backgroundColor: `rgba(${r}, ${g}, ${b}, 0.15)` }
          : { backgroundColor: `rgba(${r}, ${g}, ${b}, 0.25)` },
        borderStyle: { borderColor: colorRgb },
        textStyle: { color: colorRgb },
        starColor: colorRgb
      };
    } else {
      return {
        bgStyle: theme === 'dark' 
          ? { backgroundColor: 'rgb(30, 41, 59)' } 
          : { backgroundColor: 'rgb(243, 244, 246)' },
        borderStyle: theme === 'dark'
          ? { borderColor: 'rgb(100, 116, 139)' }
          : { borderColor: 'rgb(156, 163, 175)' },
        textStyle: theme === 'dark'
          ? { color: 'rgb(156, 163, 175)' }
          : { color: 'rgb(107, 114, 128)' },
        starColor: theme === 'dark' ? 'rgb(156, 163, 175)' : 'rgb(107, 114, 128)'
      };
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      // JPG or PNG only: the server stores the proof as an image.
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!validTypes.includes(file.type)) {
        setFileError('Please choose a JPG or PNG image, such as a screenshot of your timetable.');
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setFileError('That image is over 5 MB. Try a smaller screenshot.');
        e.target.value = '';
        return;
      }
      setFileError('');
      setPhotoFile(file);
    }
  };

  const ThumbsRating = ({ 
    category, 
    label, 
    description 
  }: { 
    category: keyof RatingState; 
    label: string; 
    description: string;
  }) => {
    const [localHover, setLocalHover] = useState<number | null>(null);
    const displayRating = localHover !== null ? localHover : ratings[category];

    const handleThumbClick = (e: React.MouseEvent, value: number) => {
      e.preventDefault();
      e.stopPropagation();
      handleRatingClick(category, value);
      setLocalHover(null); // Clear hover after click
    };

    return (
      <div className="mb-3 md:mb-6">
        <div className="mb-1 md:mb-2">
          <div className={`text-sm md:text-lg font-bold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
            {label}
          </div>
          <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {description}
          </div>
        </div>
        <div 
          className="flex gap-0.5 md:gap-1 items-center"
          onMouseLeave={() => setLocalHover(null)}
        >
          {[1, 2, 3, 4, 5].map((thumbIndex) => (
            <div
              key={thumbIndex}
              className="relative inline-block w-5 h-5 md:w-7 md:h-7"
            >
              {/* Background thumb (empty) */}
              <svg
                className={`absolute inset-0 w-full h-full ${
                  theme === 'dark' ? 'text-gray-600' : 'text-gray-300'
                }`}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>

              {/* Filled thumb overlay */}
              <svg
                className="absolute inset-0 w-full h-full text-blue-500 pointer-events-none transition-all duration-100"
                fill="currentColor"
                viewBox="0 0 24 24"
                style={{
                  clipPath: displayRating >= thumbIndex 
                    ? 'inset(0 0 0 0)' 
                    : displayRating >= thumbIndex - 0.5 
                    ? 'inset(0 50% 0 0)' 
                    : 'inset(0 100% 0 0)'
                }}
              >
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>

              {/* Left half clickable area (for half thumb) */}
              <button
                type="button"
                onClick={(e) => handleThumbClick(e, thumbIndex - 0.5)}
                onMouseEnter={() => setLocalHover(thumbIndex - 0.5)}
                onMouseDown={(e) => e.preventDefault()}
                className="absolute left-0 top-0 w-1/2 h-full cursor-pointer z-10"
                aria-label={`Rate ${thumbIndex - 0.5} thumbs`}
                tabIndex={-1}
              />

              {/* Right half clickable area (for full thumb) */}
              <button
                type="button"
                onClick={(e) => handleThumbClick(e, thumbIndex)}
                onMouseEnter={() => setLocalHover(thumbIndex)}
                onMouseDown={(e) => e.preventDefault()}
                className="absolute right-0 top-0 w-1/2 h-full cursor-pointer z-10"
                aria-label={`Rate ${thumbIndex} thumbs`}
                tabIndex={-1}
              />
            </div>
          ))}
          <span className={`ml-1 text-xs md:text-sm font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {ratings[category] > 0 ? `${(ratings[category] * 2).toFixed(0)}/10` : 'Not rated'}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
      <main className="unit-scope pt-16 md:pt-24 pb-6 md:pb-16">
        <div className="max-w-6xl mx-auto px-2 md:px-8">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="unit-crumbs">
            <Link 
              href="/universities" 
              className={`hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}
            >
              Universities
            </Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link 
              href={`/university/${slug}`}
              className={`hover:underline max-w-[120px] sm:max-w-none truncate ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}
            >
              {university.name}
            </Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            
            <Link 
              href={`/university/${slug}/unit/${unitId}`}
              className={`hover:underline uppercase ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}
            >
              {unit.displayCode ?? unit.code}
            </Link>

            {/* Final Breadcrumb segment */}
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>Write Review</span>
          </nav>
          
          {/* Review Form */}
          <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-lg md:rounded-3xl shadow-2xl p-2 md:p-10 mb-2 md:mb-6`}>
            <div className="mb-2 md:mb-8 text-center">
              <h1 className={`text-xl md:text-4xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Write a review
              </h1>
              <Link 
                href={`/university/${slug}/unit/${unitId}`}
                className={`text-sm md:text-lg font-semibold hover:underline ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
              >
                {unit.displayCode ?? unit.code} - {unit.name}
              </Link>
              <br />
              <Link 
                href={`/university/${slug}`}
                className={`text-sm hover:underline ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
              >
                {university.name}
              </Link>
            </div>

            <nav className="nd-form-nav" aria-label="Review sections">{([
              ['verification','Verification',isVerificationSectionComplete()],
              ['byline','Byline',isNameSectionComplete()],
              ['ratings','Ratings',isDimensionRatingsComplete()],
              ['experience','Experience',isSemesterYearComplete()],
              ['copy','Email copy',isEmailCopyComplete()],
              ['agreement','Agreement',isGuidelinesComplete()],
            ] as const).map(([id,label,done])=><a href={'#'+id} key={id} data-complete={done || undefined}>{done && <span aria-hidden="true">✓ </span>}{label}{done && <span className="sr-only"> (complete)</span>}</a>)}</nav>
            <form className="nd-review-form" onSubmit={handleSubmit}>
              {/* Student Verification Section */}
              <div id="verification" data-section data-complete={isVerificationSectionComplete() || undefined} className={`p-2 md:p-8 rounded-md md:rounded-xl mb-2 md:mb-8 border-2 transition-all ${
                isVerificationSectionComplete()
                  ? theme === 'dark' 
                    ? 'bg-green-900/20 border-green-500 shadow-lg shadow-green-500/50' 
                    : 'bg-green-50 border-green-500 shadow-lg shadow-green-500/30'
                  : theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-300'
              }`}>
                <h2 className={`text-sm md:text-2xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Verify you took this unit <span className={
                    isVerificationSectionComplete()
                      ? 'text-green-500'
                      : 'text-red-500'
                  }>*</span>
                  {isVerificationSectionComplete() && (
                    <span className="ml-2 text-green-500">✓</span>
                  )}
                </h2>
                <p className={`text-sm mb-2 md:mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Choose your preferred verification method
                </p>

                {/* Verification Method Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-6 mb-2 md:mb-6">
                  <button
                    type="button"
                    onClick={() => setVerificationType('photo')}
                    className={`p-2 md:p-5 rounded-md md:rounded-xl border-2 text-left transition-all cursor-pointer ${
                      verificationType === 'photo'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-500'
                        : theme === 'dark'
                        ? 'border-slate-600 bg-slate-800 hover:border-slate-500 hover:bg-slate-700'
                        : 'border-gray-300 bg-white hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-start gap-1 md:gap-3 mb-1 md:mb-2">
                      <span className="text-sm md:text-2xl">📸</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-1 md:gap-2 mb-0.5 md:mb-1">
                          <h3 className={`font-bold text-sm md:text-base ${
                            verificationType === 'photo'
                              ? theme === 'dark' ? 'text-blue-200' : 'text-gray-900'
                              : theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            1: Evidence upload
                          </h3>
                          <span className={`text-xs font-semibold px-1 md:px-2 py-0.5 rounded ${
                            theme === 'dark' ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-700'
                          }`}>
                            recommended
                          </span>
                        </div>
                        <p className={`text-sm ${
                          verificationType === 'photo'
                            ? theme === 'dark' ? 'text-blue-300' : 'text-gray-600'
                            : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          Upload a timetable or enrolment screenshot. Only moderators see it, and it is deleted within 30 days.
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVerificationType('skip')}
                    className={`p-2 md:p-5 rounded-md md:rounded-xl border-2 text-left transition-all cursor-pointer ${
                      verificationType === 'skip'
                        ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/30 dark:border-orange-500'
                        : theme === 'dark'
                        ? 'border-slate-600 bg-slate-800 hover:border-slate-500 hover:bg-slate-700'
                        : 'border-gray-300 bg-white hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-start gap-1 md:gap-3 mb-1 md:mb-2">
                      <span className="text-sm md:text-2xl">⚠️</span>
                      <div className="flex-1">
                        <h3 className={`font-bold text-sm md:text-base mb-0.5 md:mb-1 ${
                          verificationType === 'skip'
                            ? theme === 'dark' ? 'text-orange-200' : 'text-gray-900'
                            : theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          2: Skip Verification
                        </h3>
                        <p className={`text-sm ${
                          verificationType === 'skip'
                            ? theme === 'dark' ? 'text-orange-300' : 'text-gray-600'
                            : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          Submit without verification. <strong>Note: Your review may be rejected or flagged for additional moderation.</strong>
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Skip Verification Disclaimer */}
                {verificationType === 'skip' && (
                  <div className={`mb-6 p-4 rounded-lg border-l-4 border-orange-500 ${
                    theme === 'dark' ? 'bg-orange-900/20' : 'bg-orange-50'
                  }`}>
                    <div className="flex items-start gap-2">
                      <span className="text-lg">⚠️</span>
                      <div>
                        <p className={`text-sm font-bold mb-2 ${theme === 'dark' ? 'text-orange-300' : 'text-orange-800'}`}>
                          Important Disclaimer
                        </p>
                        <p className={`text-xs ${theme === 'dark' ? 'text-orange-300' : 'text-orange-800'}`}>
                          Reviews submitted without verification are subject to stricter moderation. They may be rejected if they appear suspicious, lack detail, or violate community guidelines. We strongly recommend verifying your review to ensure it gets published.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Trust Note */}
                {verificationType && verificationType !== 'skip' && (
                  <div className={`mb-4 md:mb-6 p-3 md:p-4 rounded-lg border-l-4 border-blue-500 ${
                    theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50'
                  }`}>
                    <div className="flex items-start gap-2">
                      <span className="text-sm md:text-lg">🔒</span>
                      <p className={`text-xs ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
                        <strong>Privacy guarantee:</strong> Verification details are never shown publicly. Your email and documents remain confidential.
                      </p>
                    </div>
                  </div>
                )}

                {/* Photo Upload Section */}
                {verificationType === 'photo' && (
                  <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`}>
                    <label className={`block text-sm font-bold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      Upload Evidence
                    </label>
                    <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      JPG or PNG, up to 5 MB. For example a screenshot of your timetable or enrolment.
                    </p>
                    <p className={`text-xs mb-3 font-semibold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                      🔒 Only moderators see it, and it is deleted within 30 days.
                    </p>
                    {/* TODO: Implement configurable retention period in backend */}
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={handlePhotoUpload}
                      className={`w-full px-4 py-3 rounded-lg border-2 ${
                        theme === 'dark'
                          ? 'bg-slate-800 border-slate-700 text-white'
                          : 'bg-gray-50 border-gray-300 text-gray-900'
                      } file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer`}
                    />
                    {fileError && (
                      <p role="alert" className="form-inline-error">{fileError}</p>
                    )}
                    {photoFile && (
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-green-600 text-xl">✓</span>
                        <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {photoFile.name} ({(photoFile.size / 1024).toFixed(1)} KB)
                        </span>
                        <button
                          type="button"
                          onClick={() => setPhotoFile(null)}
                          className="text-red-600 hover:text-red-700 text-sm font-semibold ml-auto cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {!verificationType && (
                  <p className={`text-sm italic text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Please select a verification method above
                  </p>
                )}
              </div>

              {/* Name Preference Section */}
              <div id="byline" data-section data-complete={isNameSectionComplete() || undefined} className={`p-4 md:p-8 rounded-xl mb-4 md:mb-8 border-2 transition-all ${
                isNameSectionComplete()
                  ? theme === 'dark' 
                    ? 'bg-green-900/20 border-green-500 shadow-lg shadow-green-500/50' 
                    : 'bg-green-50 border-green-500 shadow-lg shadow-green-500/30'
                  : theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-300'
              }`}>
                <h2 className={`text-sm md:text-2xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  How would you like to be referred to? <span className={
                    isNameSectionComplete()
                      ? 'text-green-500'
                      : 'text-red-500'
                  }>*</span>
                  {isNameSectionComplete() && (
                    <span className="ml-2 text-green-500">✓</span>
                  )}
                </h2>
                <p className={`text-sm mb-3 md:mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Choose how you want to appear in your review. For example: &quot;John, took unit in 2025, Semester 1&quot; or &quot;Anonymous Student, took unit in 2025, Semester 1&quot;
                </p>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      id="customName"
                      name="namePreference"
                      checked={!useAnonymous}
                      onChange={() => setUseAnonymous(false)}
                      className="w-4 h-4 md:w-5 md:h-5 text-blue-600 focus:ring-2 focus:ring-blue-500"
                    />
                    <label htmlFor="customName" className={`flex-1 cursor-pointer ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      <span className="text-sm md:text-base font-semibold">{profile?'Use my username':'Use a display name'}</span>
                    </label>
                  </div>
                  
                  {!useAnonymous && (
                    <div className="ml-8">
                      <input
                        type="text"
                        value={displayName}
                        readOnly={!!profile}
                        onChange={event=>setGuestName(event.target.value)}
                        aria-label="Display name"
                        maxLength={40}
                        placeholder="Enter your first name or preferred name"
                        className={`w-3/4 md:w-full px-3 py-2 md:px-4 md:py-3 rounded-lg border-2 text-sm md:text-base ${
                          theme === 'dark'
                            ? 'bg-slate-900 border-slate-700 text-white placeholder-gray-500'
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                        } focus:outline-none focus:border-blue-500`}
                      />
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      id="anonymous"
                      name="namePreference"
                      checked={useAnonymous}
                      onChange={() => {
                        setUseAnonymous(true);
                      }}
                      className="w-4 h-4 md:w-5 md:h-5 text-blue-600 focus:ring-2 focus:ring-blue-500"
                    />
                    <label htmlFor="anonymous" className={`flex-1 cursor-pointer ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      <span className="text-sm md:text-base font-semibold">Anonymous Student</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Unit Ratings Section - Academic */}
              <div id="ratings" data-section data-complete={isDimensionRatingsComplete() || undefined} className={`p-2 md:p-4 rounded-md md:rounded-xl mb-2 md:mb-6 border-2 transition-all ${
                isDimensionRatingsComplete()
                  ? theme === 'dark' 
                    ? 'bg-green-900/20 border-green-500 shadow-lg shadow-green-500/50' 
                    : 'bg-green-50 border-green-500 shadow-lg shadow-green-500/30'
                  : theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-300'
              }`}>
                <div className="flex items-center justify-between mb-1 md:mb-2">
                  <h2 className={`text-sm md:text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Unit Ratings <span className="text-red-500">*</span>
                  </h2>
                  {isDimensionRatingsComplete() && (
                    <span className="text-green-500 text-sm md:text-xl font-bold">✓</span>
                  )}
                </div>
                <p className={`text-xs mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Rate all 12 components to help future students
                </p>
                <p className={`text-xs mb-2 md:mb-4 italic font-semibold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                  Note: Higher ratings = more favorable/positive outcomes across all dimensions
                </p>

                {/* Academic Ratings */}
                <div className="mb-2 md:mb-4">
                  <h3 className={`text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                    Academic (6 components)
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-2 gap-2 md:gap-3">
                    <StarRating 
                      category="instructional_clarity" 
                      value={ratings.instructional_clarity}
                      onRate={(v) => handleRatingClick('instructional_clarity', v)}
                      theme={theme} 
                      label="Instructional Quality" 
                      description="How effective was the teaching and instruction?"
                    />
                    <StarRating 
                      category="difficulty" 
                      value={ratings.difficulty}
                      onRate={(v) => handleRatingClick('difficulty', v)}
                      theme={theme} 
                      label="Manageable Difficulty" 
                      description="How manageable was the difficulty level?"
                    />
                    <StarRating 
                      category="workload" 
                      value={ratings.workload}
                      onRate={(v) => handleRatingClick('workload', v)}
                      theme={theme} 
                      label="Reasonable Workload" 
                      description="How reasonable was the workload?"
                    />
                    <StarRating 
                      category="assessment_fairness" 
                      value={ratings.assessment_fairness}
                      onRate={(v) => handleRatingClick('assessment_fairness', v)}
                      theme={theme} 
                      label="Assessment Fairness" 
                      description="How fair and transparent was the assessment?"
                    />
                    <StarRating 
                      category="content_clarity" 
                      value={ratings.content_clarity}
                      onRate={(v) => handleRatingClick('content_clarity', v)}
                      theme={theme} 
                      label="Course Organisation" 
                      description="How well organised was the unit?"
                    />
                    <StarRating 
                      category="support_access" 
                      value={ratings.support_access}
                      onRate={(v) => handleRatingClick('support_access', v)}
                      theme={theme} 
                      label="Support Availability" 
                      description="How available was support when needed?"
                    />
                  </div>
                </div>

                {/* Student Experience Ratings */}
                <div>
                  <h3 className={`text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
                    Student Experience (6 components)
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-2 gap-2 md:gap-3">
                    <StarRating 
                      category="enjoyment" 
                      value={ratings.enjoyment}
                      onRate={(v) => handleRatingClick('enjoyment', v)}
                      theme={theme} 
                      label="Enjoyment" 
                      description="How enjoyable was this unit?"
                    />
                    <StarRating 
                      category="stress" 
                      value={ratings.stress}
                      onRate={(v) => handleRatingClick('stress', v)}
                      theme={theme} 
                      label="Low Stress Levels" 
                      description="How manageable were the stress levels?"
                    />
                    <StarRating 
                      category="value_for_effort" 
                      value={ratings.value_for_effort}
                      onRate={(v) => handleRatingClick('value_for_effort', v)}
                      theme={theme} 
                      label="Value for Effort" 
                      description="How worthwhile was the effort invested?"
                    />
                    <StarRating 
                      category="career_relevance" 
                      value={ratings.career_relevance}
                      onRate={(v) => handleRatingClick('career_relevance', v)}
                      theme={theme} 
                      label="Career Relevance" 
                      description="How relevant is this to your career?"
                    />
                    <StarRating 
                      category="learning_value" 
                      value={ratings.learning_value}
                      onRate={(v) => handleRatingClick('learning_value', v)}
                      theme={theme} 
                      label="Learning Value" 
                      description="How much did you learn?"
                    />
                    <StarRating 
                      category="satisfaction" 
                      value={ratings.satisfaction}
                      onRate={(v) => handleRatingClick('satisfaction', v)}
                      theme={theme} 
                      label="Satisfaction of Student Experience" 
                      description="How satisfied were you with the overall experience?"
                    />
                  </div>
                </div>
              </div>

              {/* Overall Rating Preview */}
              {(() => {
                const currentOverall = calculateCurrentOverallRating();
                const colorScheme = getRatingColorScheme(currentOverall);
                const displayRating = currentOverall * 2; // Convert to 0-10 scale
                const filledCount = getFilledDimensionsCount();
                
                return (
                  <div 
                    className="p-3 md:p-6 rounded-xl mb-3 md:mb-6 border-2 transition-all"
                    style={{ ...colorScheme.bgStyle, ...colorScheme.borderStyle }}
                  >
                    <div className="flex items-center justify-between mb-2 md:mb-4">
                      <h3 className="text-sm md:text-xl font-bold" style={colorScheme.textStyle}>
                        Overall Rating Preview
                      </h3>
                      <span className="text-sm font-semibold" style={colorScheme.textStyle}>
                        {filledCount}/12 ratings filled
                      </span>
                    </div>
                    
                    {currentOverall > 0 ? (
                      <div className="space-y-2 md:space-y-4">
                        {/* Rating Display */}
                        <div className="text-center">
                          <span className="text-3xl md:text-5xl font-bold" style={colorScheme.textStyle}>
                            {displayRating % 1 === 0 ? displayRating.toFixed(0) : displayRating.toFixed(1)}/10
                          </span>
                        </div>
                        
                        {/* Stars Display - Centered and Large */}
                        <div className="flex items-center justify-center gap-1 md:gap-2 flex-wrap">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((starIndex) => {
                            // Each star represents 0.5 on the 0-5 scale (1 point on the 0-10 scale)
                            // Star 1 = 0.5, Star 2 = 1.0, Star 3 = 1.5, etc.
                            const starThreshold = starIndex * 0.5;
                            
                            // Calculate fill percentage
                            let fillPercentage = 0;
                            if (currentOverall >= starThreshold) {
                              // Star is fully filled
                              fillPercentage = 100;
                            } else if (currentOverall > starThreshold - 0.5) {
                              // Star is partially filled
                              fillPercentage = ((currentOverall - (starThreshold - 0.5)) / 0.5) * 100;
                            }
                            
                            return (
                              <div
                                key={starIndex}
                                className="relative inline-block w-6 h-6 md:w-9 md:h-9"
                              >
                                {/* Background star (empty) */}
                                <svg
                                  className={`absolute inset-0 w-full h-full ${
                                    theme === 'dark' ? 'text-gray-700' : 'text-gray-300'
                                  }`}
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                                </svg>

                                {/* Filled star overlay with dynamic color */}
                                <svg
                                  className="absolute inset-0 w-full h-full transition-all duration-300"
                                  fill={colorScheme.starColor}
                                  viewBox="0 0 24 24"
                                  style={{
                                    clipPath: `inset(0 ${100 - fillPercentage}% 0 0)`
                                  }}
                                >
                                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                                </svg>
                              </div>
                            );
                          })}
                        </div>
                        
                        <p className={`text-sm text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          This is a live preview based on your {filledCount} rating{filledCount !== 1 ? 's' : ''}. 
                          {filledCount < 12 && ' Complete all 12 ratings for your final score.'}
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-4 md:py-8">
                        <div className="flex items-center justify-center gap-1 md:gap-2 flex-wrap mb-2 md:mb-4">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((starIndex) => (
                            <div
                              key={starIndex}
                              className="relative inline-block w-6 h-6 md:w-9 md:h-9"
                            >
                              <svg
                                className={`w-full h-full ${
                                  theme === 'dark' ? 'text-gray-700' : 'text-gray-300'
                                }`}
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                              </svg>
                            </div>
                          ))}
                        </div>
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          Start rating the unit to see your overall rating preview
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Review Details */}
              <div id="experience" data-section data-complete={isSemesterYearComplete() || undefined} className={`p-2 md:p-8 rounded-md md:rounded-xl mb-2 md:mb-8 border-2 transition-all ${
                isSemesterYearComplete()
                  ? theme === 'dark' 
                    ? 'bg-green-900/20 border-green-500 shadow-lg shadow-green-500/50' 
                    : 'bg-green-50 border-green-500 shadow-lg shadow-green-500/30'
                  : theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-300'
              }`}>
                <div className="flex items-center justify-between mb-2 md:mb-4">
                  <h2 className={`text-sm md:text-2xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Your Experience <span className="text-red-500">*</span>
                  </h2>
                  {isSemesterYearComplete() && (
                    <span className="text-green-500 text-sm md:text-2xl font-bold">✓</span>
                  )}
                </div>
                <p className={`text-sm mb-2 md:mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  When did you take this unit?
                </p>

                {/* Semester and Year */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-6 mb-2 md:mb-6">
                  <div>
                    <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      Semester Taken <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className={`w-full px-2 md:px-4 py-1.5 md:py-3 rounded-md md:rounded-xl border-2 text-sm md:text-base ${
                        theme === 'dark' 
                          ? 'bg-slate-900 border-slate-700 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      } focus:outline-none focus:border-blue-500 transition-colors`}
                      required
                    >
                      <option value="">Select semester</option>
                      <option value="Semester 1">Semester 1</option>
                      <option value="Semester 2">Semester 2</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      Year Taken <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      placeholder="2025"
                      min="2000"
                      max="2030"
                      className={`w-full px-2 md:px-4 py-1.5 md:py-3 rounded-md md:rounded-xl border-2 text-sm md:text-base ${
                        theme === 'dark' 
                          ? 'bg-slate-900 border-slate-700 text-white placeholder-gray-500' 
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                      } focus:outline-none focus:border-blue-500 transition-colors`}
                      required
                    />
                  </div>
                </div>

                {/* Written Review (Optional) */}
                <div className="mb-2 md:mb-6">
                  <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    Your Review (Optional)
                  </label>
                  <p className={`text-xs mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Share your overall experience with this unit
                  </p>
                  <textarea
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="e.g., What did you think of this unit? What were the highlights and challenges? How was the teaching style?"
                    className={`w-full h-24 md:h-40 px-2 md:px-4 py-1.5 md:py-3 rounded-md md:rounded-xl border-2 text-sm md:text-base ${
                      theme === 'dark' 
                        ? 'bg-slate-900 border-slate-700 text-white placeholder-gray-500' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                    } focus:outline-none focus:border-blue-500 transition-colors`}
                  />
                </div>

                {/* Grade Received (Optional) */}
                <div className="mb-2 md:mb-6">
                  <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    Grade Received (Optional)
                  </label>
                  <p className={`text-xs mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Enter a number (0–100) or a grade: Fail, Pass, Credit, Distinction, HD
                  </p>
                  <input
                    type="text"
                    value={gradeReceived}
                    onChange={(e) => setGradeReceived(e.target.value)}
                    placeholder="e.g. 75, HD, Distinction, Pass..."
                    className={`w-40 md:w-52 px-2 md:px-3 py-1.5 md:py-2 rounded-md border-2 text-sm ${
                      theme === 'dark'
                        ? 'bg-slate-900 border-slate-700 text-white placeholder-gray-500'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                    } ${
                      gradeReceived && !parseGradeInput(gradeReceived)
                        ? 'border-red-500'
                        : gradeReceived && parseGradeInput(gradeReceived)
                        ? 'border-green-500'
                        : ''
                    } focus:outline-none focus:border-blue-500 transition-colors`}
                  />
                  {gradeReceived && !parseGradeInput(gradeReceived) && (
                    <p className="text-xs text-red-500 mt-1">Invalid grade: enter 0–100 or Fail / Pass / Credit / Distinction / HD</p>
                  )}
                  {gradeReceived && parseGradeInput(gradeReceived) && (
                    <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>Will be shown as: <strong>{parseGradeInput(gradeReceived)}</strong></p>
                  )}
                </div>

                {/* Tips for Future Students (Optional) */}
                <div>
                  <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    Tips for Future Students (Optional)
                  </label>
                  <p className={`text-xs mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Share any tips, study strategies, or advice that would help future students succeed
                  </p>
                  <textarea
                    value={studyTips}
                    onChange={(e) => setStudyTips(e.target.value)}
                    placeholder="e.g., Start assignments early, attend all tutorials, review lecture notes before exams, use specific textbooks or resources, form study groups..."
                    className={`w-full h-20 md:h-32 px-2 md:px-4 py-1.5 md:py-3 rounded-md md:rounded-xl border-2 text-sm md:text-base ${
                      theme === 'dark' 
                        ? 'bg-slate-900 border-slate-700 text-white placeholder-gray-500' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                    } focus:outline-none focus:border-blue-500 transition-colors`}
                  />
                </div>
              </div>

              {/* Email Copy Section */}
              <div id="copy" data-section data-complete={isEmailCopyComplete() || undefined} className={`p-4 md:p-6 rounded-xl mb-4 md:mb-6 border-2 transition-all ${
                isEmailCopyComplete()
                  ? theme === 'dark' ? 'bg-green-900/20 border-green-500' : 'bg-green-50 border-green-500'
                  : theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-300'
              }`}>
                <h2 className={`text-sm md:text-xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Get a copy (Optional)
                </h2>
                <p className={`text-sm mb-3 md:mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  We'll email your review and its review code right after you submit.
                </p>

                <div className="flex items-center gap-3 mb-3 md:mb-4">
                  <input
                    type="radio"
                    id="sendCopy"
                    name="emailCopy"
                    checked={sendEmailCopy}
                    onChange={() => {
                      setSendEmailCopy(true);
                      setEmailCopyChosen(true);
                    }}
                    className="w-4 h-4 md:w-5 md:h-5 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  />
                  <label htmlFor="sendCopy" className={`flex-1 cursor-pointer ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    <span className="text-sm md:text-base font-semibold">Yes, send me a copy of my review</span>
                  </label>
                </div>
                
                {sendEmailCopy && (
                  <div className="ml-8">
                    <label className={`block text-sm font-bold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={copyEmail}
                      onChange={(e) => setCopyEmail(e.target.value)}
                      placeholder="your.email@example.com"
                      className={`w-full px-4 py-3 rounded-lg border-2 text-sm md:text-base ${
                        theme === 'dark'
                          ? 'bg-slate-900 border-slate-700 text-white placeholder-gray-500'
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                      } focus:outline-none focus:border-blue-500`}
                    />
                    <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      We&apos;ll send you a summary of your review once it&apos;s submitted for moderation
                    </p>
                  </div>
                )}
                
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    id="noSendCopy"
                    name="emailCopy"
                    checked={emailCopyChosen && !sendEmailCopy}
                    onChange={() => {
                      setSendEmailCopy(false);
                      setEmailCopyChosen(true);
                      setCopyEmail('');
                    }}
                    className="w-4 h-4 md:w-5 md:h-5 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  />
                  <label htmlFor="noSendCopy" className={`flex-1 cursor-pointer ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    <span className="text-sm md:text-base font-semibold">No, don&apos;t send me a copy</span>
                  </label>
                </div>
              </div>

              {/* Community Guidelines Acceptance */}
              <div id="agreement" data-section data-complete={isGuidelinesComplete() || undefined} className={`p-2 md:p-8 rounded-md md:rounded-xl mb-2 md:mb-8 border-2 transition-all ${
                isGuidelinesComplete()
                  ? theme === 'dark' 
                    ? 'bg-green-900/20 border-green-500 shadow-lg shadow-green-500/50' 
                    : 'bg-green-50 border-green-500 shadow-lg shadow-green-500/30'
                  : theme === 'dark'
                    ? 'bg-slate-800/50 border-slate-700'
                    : 'bg-gray-50 border-gray-300'
              }`}>
                <div className="flex items-center justify-between mb-2 md:mb-4">
                  <h3 className={`text-sm md:text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Review Agreement <span className="text-red-500">*</span>
                  </h3>
                  {isGuidelinesComplete() && (
                    <span className="text-green-500 text-sm md:text-2xl font-bold">✓</span>
                  )}
                </div>
                <div className="flex items-start gap-2 md:gap-4">
                  <input
                    type="checkbox"
                    id="guidelinesCheckbox"
                    checked={guidelinesAccepted}
                    onChange={(e) => setGuidelinesAccepted(e.target.checked)}
                    className={`mt-0.5 md:mt-1 w-4 md:w-5 h-4 md:h-5 rounded cursor-pointer transition-all ${
                      guidelinesAccepted
                        ? 'accent-green-600'
                        : 'accent-blue-600'
                    }`}
                  />
                  <label 
                    htmlFor="guidelinesCheckbox" 
                    className={`flex-1 cursor-pointer ${
                      guidelinesAccepted
                        ? theme === 'dark' ? 'text-green-200' : 'text-green-900'
                        : theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}
                  >
                    <span className="font-semibold text-sm">
                      I have read and agree to follow the{' '}
                      <Link 
                        href="/guidelines" 
                        target="_blank"
                        className={`underline hover:no-underline ${
                          guidelinesAccepted
                            ? theme === 'dark' ? 'text-green-300' : 'text-green-700'
                            : 'text-blue-600 hover:text-blue-700'
                        }`}
                      >
                        Content/Moderation Policy
                      </Link>
                    </span>
                    <p className={`text-xs md:text-sm mt-0.5 md:mt-1 ${
                      guidelinesAccepted
                        ? theme === 'dark' ? 'text-green-300' : 'text-green-700'
                        : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      Your review will be moderated to ensure it meets our community standards.
                    </p>
                  </label>
                </div>
              </div>

              {/* Validation Message */}
              {!isFormValid() && (
                <div className={`p-4 rounded-lg mb-6 ${
                  theme === 'dark' ? 'bg-blue-900/20 border-2 border-blue-600' : 'bg-blue-50 border-2 border-blue-400'
                }`}>
                  <div className="flex items-start gap-3">
                    <span className="text-xl">ℹ️</span>
                    <div>
                      <p className={`text-sm md:text-base font-semibold mb-1 ${theme === 'dark' ? 'text-blue-200' : 'text-blue-900'}`}>
                        To submit your review:
                      </p>
                      <ul className={`text-sm space-y-1 ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
                        {!isDimensionRatingsComplete() && (
                          <li>• Rate all {getFilledDimensionsCount()}/12 unit rating categories</li>
                        )}
                        {(!verificationType || (verificationType === 'photo' && !photoFile)) && (
                          <li>• Complete student verification</li>
                        )}
                        {!useAnonymous && displayName.trim() === '' && (
                          <li>• Choose how you&apos;d like to be referred to</li>
                        )}
                        {(semester === '' || year === '') && (
                          <li>• Select semester and year</li>
                        )}
                        {!guidelinesAccepted && (
                          <li>• Accept the community guidelines</li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {submitError && (
                <div role="alert" className="form-submit-error">
                  <strong>Your review wasn’t sent.</strong> {submitError}
                </div>
              )}
              {!isFormValid() && (
                <p className="form-missing" aria-live="polite">
                  Still needed:{' '}
                  {[
                    !isVerificationSectionComplete() && 'verification',
                    !isNameSectionComplete() && 'your display name',
                    !isDimensionRatingsComplete() && 'all 12 ratings',
                    !(semester !== '' && year !== '') && 'semester and year',
                    !guidelinesAccepted && 'the review agreement',
                  ].filter(Boolean).join(', ')}
                </p>
              )}

              {/* Submit Buttons */}
              <div className="form-actions flex gap-2 md:gap-4">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to cancel and go back to the unit page?')) {
                      router.push(`/university/${slug}/unit/${unitId}`);
                    }
                  }}
                  className={`flex-1 flex items-center justify-center py-2 md:py-4 px-3 md:px-6 rounded-md md:rounded-xl text-sm md:text-base font-bold text-center transition-all cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isFormValid() || isSubmitting}
                  className={`flex-1 py-2 md:py-4 px-3 md:px-6 rounded-md md:rounded-xl text-sm md:text-base font-bold transition-all ${
                    isFormValid() && !isSubmitting
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-xl cursor-pointer'
                      : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  }`}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit for Review'}
                </button>
              </div>

            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
