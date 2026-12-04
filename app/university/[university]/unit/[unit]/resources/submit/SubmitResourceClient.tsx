'use client';
import {studentAuth} from '@/lib/student-auth';
import {useAccount} from '@/contexts/AccountContext';

import { useState } from 'react';


import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import type { Unit } from '@/lib/units-data';

const universities: Record<string, { name: string }> = {
  usyd: { name: 'University of Sydney' },
  uoa: { name: 'University of Auckland' },
  unsw: { name: 'University of New South Wales' },
  uwa: { name: 'University of Western Australia' },
};

type ResourceType = 'google_drive' | 'file';
type ResourceCategory = 'assignments' | 'exams' | 'quizzes' | 'practicals' | 'general_notes';

// Validate that a string looks like a Google Drive / Docs URL
function isGoogleDriveUrl(url: string): boolean {
  return /(?:drive|docs)\.google\.com/.test(url);
}

// The server page looks up this one unit and passes it in, so the browser never
// downloads the full unit catalogue.
export default function SubmitResourceClient({ unit: unit_ }: { unit: Unit }) {
  const {session}=useAccount();
  const params = useParams();
  const { theme } = useTheme();
  const router = useRouter();

  const universitySlug = params.university as string;
  const unitSlug = params.unit as string;

  const unitData = unit_;
  const university = universities[universitySlug];
  const unit = unitData
    ? { code: unitData.code, name: unitData.name, displayCode: unitData.displayCode }
    : null;

  // Verification
  const [verificationType, setVerificationType] = useState<'photo' | 'skip' | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Identity
  const [displayName, setDisplayName] = useState('');
  const [useAnonymous, setUseAnonymous] = useState(false);

  // Resource details
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Resource content
  const [resourceType, setResourceType] = useState<ResourceType>('google_drive');
  const [resourceCategory, setResourceCategory] = useState<ResourceCategory | null>(null);
  const [driveUrl, setDriveUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Drag and drop
  const [isDragging, setIsDragging] = useState(false);

  // Submission
  const [email, setEmail] = useState('');
  const [guidelinesAccepted, setGuidelinesAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation
  const isVerificationComplete = () => verificationType !== null;
  const isNameComplete = () => useAnonymous || displayName.trim().length >= 2;
  const isTitleValid = title.trim().length >= 3;

  const isDriveUrlValid = driveUrl.trim() !== '' && isGoogleDriveUrl(driveUrl.trim());
  const isFileValid = selectedFile !== null;

  const isContentValid =
    (resourceType === 'google_drive' && isDriveUrlValid) ||
    (resourceType === 'file' && isFileValid);

  const isResourceCategoryValid = resourceCategory !== null;

  const canSubmit =
    isVerificationComplete() &&
    isNameComplete() &&
    isTitleValid &&
    isResourceCategoryValid &&
    isContentValid &&
    guidelinesAccepted &&
    !isSubmitting;

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel and go back to the unit page?')) {
      router.push(`/university/${universitySlug}/unit/${unitSlug}`);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPG, PNG) or PDF');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }
    setPhotoFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !unit) return;
    setIsSubmitting(true);
    try {
      const token = (await studentAuth?.auth.getSession())?.data.session?.access_token;
      if (session && !token) throw new Error('Your session expired. Sign in again to credit this upload.');
      const authHeaders:Record<string,string> = token ? {Authorization:'Bearer '+token} : {};
      const submitterName = useAnonymous ? 'Anonymous Student' : displayName.trim();

      if (resourceType === 'file' && selectedFile) {
        // Send as FormData so the API can receive the binary file
        const formData = new FormData();
        formData.append('unitCode', unit.code);
        formData.append('universitySlug', universitySlug);
        formData.append('title', title.trim());
        formData.append('description', description.trim());
        formData.append('resourceType', 'file');
        formData.append('resourceCategory', resourceCategory!);
        formData.append('submitterName', submitterName);
        formData.append('submitterEmail', email.trim());
        formData.append('file', selectedFile, selectedFile.name);

        const res = await fetch('/api/resources/submit', {
          method: 'POST',
          headers: authHeaders,
          body: formData,
          // Note: do NOT set Content-Type header — browser sets it with boundary automatically
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(err.details ? `${err.error}: ${err.details}` : (err.error || `HTTP ${res.status}`));
        }
      } else {
        // JSON path for Google Drive links
        const payload = {
          unitCode: unit.code,
          universitySlug,
          title: title.trim(),
          description: description.trim() || null,
          resourceType,
          resourceCategory: resourceCategory!,
          content: driveUrl.trim(),
          submitterName,
          submitterEmail: email.trim() || null,
        };
        const res = await fetch('/api/resources/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(err.details ? `${err.error}: ${err.details}` : (err.error || `HTTP ${res.status}`));
        }
      }

      router.push('/resource-submitted');
    } catch (err) {
      alert(`Failed to submit: ${err instanceof Error ? err.message : 'Please try again.'}`);
      setIsSubmitting(false);
    }
  };

  if (!unit || !university) {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>
        <main className="unit-scope resource-form-page pt-28 pb-16">
          <div className="max-w-6xl mx-auto px-8 text-center">
            <h1 className={`text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Unit Not Found</h1>
          </div>
        </main>
      </div>
    );
  }

  const unitCode = unit.displayCode ?? unit.code;

  const sectionClass = (complete: boolean) =>
    `p-2 md:p-8 rounded-md md:rounded-xl mb-2 md:mb-8 border-2 transition-all ${
      complete
        ? theme === 'dark'
          ? 'bg-green-900/20 border-green-500 shadow-lg shadow-green-500/50'
          : 'bg-green-50 border-green-500 shadow-lg shadow-green-500/30'
        : theme === 'dark'
        ? 'bg-slate-800 border-slate-700'
        : 'bg-gray-50 border-gray-300'
    }`;

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'}`}>

      <main className="unit-scope resource-form-page pt-16 md:pt-24 pb-6 md:pb-16">
        <div className="max-w-6xl mx-auto px-2 md:px-8">

          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="unit-crumbs">
            <Link href="/universities" className={`hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>Universities</Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link href={`/university/${universitySlug}`} className={`hover:underline max-w-[120px] sm:max-w-none truncate ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>{university.name}</Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link href={`/university/${universitySlug}/unit/${unitSlug}`} className={`hover:underline uppercase ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>{unitCode}</Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <Link href={`/university/${universitySlug}/unit/${unitSlug}/resources`} className={`hover:underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>Resources</Link>
            <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>/</span>
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>Submit</span>
          </nav>

          {/* ONE tall form box */}
          <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} rounded-lg md:rounded-3xl shadow-2xl p-2 md:p-10 mb-2 md:mb-6`}>

            {/* Title */}
            <div className="mb-2 md:mb-8 text-center">
              <h1 className={`text-xl md:text-4xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Share a study resource
              </h1>
              <p className={`text-sm md:text-base mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Free hosting for your notes, practice questions and guides. No account needed.
              </p>
              <Link
                href={`/university/${universitySlug}/unit/${unitSlug}`}
                className={`text-sm md:text-lg font-semibold hover:underline ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
              >
                {unitCode} - {unit.name}
              </Link>
              <br />
              <Link
                href={`/university/${universitySlug}`}
                className={`text-sm hover:underline ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
              >
                {university.name}
              </Link>
            </div>

            <nav className="nd-form-nav" aria-label="Resource sections">{([
              ['verification', 'Verification', isVerificationComplete()],
              ['byline', 'Byline', isNameComplete()],
              ['details', 'Details', isTitleValid && isResourceCategoryValid],
              ['file', resourceType === 'google_drive' ? 'Drive link' : 'File', isContentValid],
              ['agreement', 'Agreement', guidelinesAccepted],
            ] as const).map(([id, label, done]) => <a href={'#' + id} key={id} data-complete={done || undefined}>{done && <span aria-hidden="true">✓ </span>}{label}{done && <span className="sr-only"> (complete)</span>}</a>)}</nav>
            <form className="nd-review-form" onSubmit={handleSubmit}>

              {/* Verification */}
              <div id="verification" data-section data-complete={isVerificationComplete() || undefined} className={sectionClass(isVerificationComplete())}>
                <h2 className={`text-sm md:text-2xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Verify you took this unit{' '}
                  <span className={isVerificationComplete() ? 'text-green-500' : 'text-red-500'}>*</span>
                  {isVerificationComplete() && <span className="ml-2 text-green-500">✓</span>}
                </h2>
                <p className={`text-sm mb-2 md:mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Choose your preferred verification method
                </p>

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
                          <h3 className={`font-bold text-sm md:text-base ${verificationType === 'photo' ? (theme === 'dark' ? 'text-blue-200' : 'text-gray-900') : (theme === 'dark' ? 'text-white' : 'text-gray-900')}`}>
                            1: Evidence upload
                          </h3>
                          <span className={`text-xs font-semibold px-1 md:px-2 py-0.5 rounded ${theme === 'dark' ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-700'}`}>
                            recommended
                          </span>
                        </div>
                        <p className={`text-sm ${verificationType === 'photo' ? (theme === 'dark' ? 'text-blue-300' : 'text-gray-600') : (theme === 'dark' ? 'text-gray-400' : 'text-gray-600')}`}>
                          Upload a timetable or enrollment screenshot. We store it securely and auto-delete after 7 days.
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
                        <h3 className={`font-bold text-sm md:text-base mb-0.5 md:mb-1 ${verificationType === 'skip' ? (theme === 'dark' ? 'text-orange-200' : 'text-gray-900') : (theme === 'dark' ? 'text-white' : 'text-gray-900')}`}>
                          2: Skip Verification
                        </h3>
                        <p className={`text-sm ${verificationType === 'skip' ? (theme === 'dark' ? 'text-orange-300' : 'text-gray-600') : (theme === 'dark' ? 'text-gray-400' : 'text-gray-600')}`}>
                          Submit without verification. <strong>Note: Your resource may be rejected or flagged for additional moderation.</strong>
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                {verificationType === 'skip' && (
                  <div className={`mb-6 p-4 rounded-lg border-l-4 border-orange-500 ${theme === 'dark' ? 'bg-orange-900/20' : 'bg-orange-50'}`}>
                    <div className="flex items-start gap-2">
                      <span className="text-lg">⚠️</span>
                      <div>
                        <p className={`text-sm font-bold mb-2 ${theme === 'dark' ? 'text-orange-300' : 'text-orange-800'}`}>Important Disclaimer</p>
                        <p className={`text-xs ${theme === 'dark' ? 'text-orange-300' : 'text-orange-800'}`}>
                          Resources submitted without verification are subject to stricter moderation. They may be rejected if they appear suspicious, are irrelevant, or violate community guidelines. We strongly recommend verifying to ensure your resource gets published.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {verificationType === 'photo' && (
                  <div className={`mb-4 md:mb-6 p-3 md:p-4 rounded-lg border-l-4 border-blue-500 ${theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
                    <div className="flex items-start gap-2">
                      <span className="text-sm md:text-lg">🔒</span>
                      <p className={`text-xs ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
                        <strong>Privacy guarantee:</strong> Verification details are never shown publicly. Your documents remain confidential.
                      </p>
                    </div>
                  </div>
                )}

                {verificationType === 'photo' && (
                  <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`}>
                    <label className={`block text-sm font-bold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Upload Evidence</label>
                    <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Accepted: JPG, PNG, PDF (max 5MB). Examples: timetable, enrollment screenshot, transcript
                    </p>
                    <p className={`text-xs mb-3 font-semibold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>🗑️ Files auto-delete after 7 days</p>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,application/pdf"
                      onChange={handlePhotoUpload}
                      className={`w-full px-4 py-3 rounded-lg border-2 ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer`}
                    />
                    {photoFile && (
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-green-600 text-xl">✓</span>
                        <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {photoFile.name} ({(photoFile.size / 1024).toFixed(1)} KB)
                        </span>
                        <button type="button" onClick={() => setPhotoFile(null)} className="text-red-600 hover:text-red-700 text-sm font-semibold ml-auto cursor-pointer">Remove</button>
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

              {/* Name */}
              <div id="byline" data-section data-complete={isNameComplete() || undefined} className={sectionClass(isNameComplete())}>
                <h2 className={`text-sm md:text-2xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  How would you like to be referred to?{' '}
                  <span className={isNameComplete() ? 'text-green-500' : 'text-red-500'}>*</span>
                  {isNameComplete() && <span className="ml-2 text-green-500">✓</span>}
                </h2>
                <p className={`text-sm mb-3 md:mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Choose how you want to appear on your resource. For example: &quot;Uploaded by John, 25/5/2026&quot; or &quot;Uploaded by Anonymous Student, 25/5/2026&quot;
                </p>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <input type="radio" id="customName" name="namePreference" checked={!useAnonymous} onChange={() => setUseAnonymous(false)} className="w-4 h-4 md:w-5 md:h-5 text-blue-600 focus:ring-2 focus:ring-blue-500" />
                    <label htmlFor="customName" className={`flex-1 cursor-pointer ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      <span className="text-sm md:text-base font-semibold">Use a custom name</span>
                    </label>
                  </div>
                  {!useAnonymous && (
                    <div className="ml-8">
                      <input
                        type="text"
                        value={displayName}
                        onChange={e => setDisplayName(e.target.value)}
                        placeholder="Enter your first name or preferred name"
                        maxLength={60}
                        className={`w-3/4 md:w-full px-3 py-2 md:px-4 md:py-3 rounded-lg border-2 text-sm md:text-base ${
                          theme === 'dark'
                            ? 'bg-slate-900 border-slate-700 text-white placeholder-gray-500'
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                        } focus:outline-none focus:border-blue-500`}
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <input type="radio" id="anonymous" name="namePreference" checked={useAnonymous} onChange={() => { setUseAnonymous(true); setDisplayName(''); }} className="w-4 h-4 md:w-5 md:h-5 text-blue-600 focus:ring-2 focus:ring-blue-500" />
                    <label htmlFor="anonymous" className={`flex-1 cursor-pointer ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                      <span className="text-sm md:text-base font-semibold">Anonymous Student</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Resource Details */}
              <div id="details" data-section data-complete={(isTitleValid && isResourceCategoryValid) || undefined} className={sectionClass(isTitleValid && isResourceCategoryValid)}>
                <h2 className={`text-sm md:text-2xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Resource Details{' '}
                  <span className={(isTitleValid && isResourceCategoryValid) ? 'text-green-500' : 'text-red-500'}>*</span>
                  {(isTitleValid && isResourceCategoryValid) && <span className="ml-2 text-green-500">✓</span>}
                </h2>
                <p className={`text-sm mb-2 md:mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Give your resource a clear, descriptive title and type
                </p>

                <div className="mb-3 md:mb-6">
                  <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g., Week 3-6 Lecture Notes Summary, Past Exam 2023, Formula Sheet"
                    maxLength={120}
                    className={`w-full px-2 md:px-4 py-1.5 md:py-3 rounded-md md:rounded-xl border-2 text-sm md:text-base focus:outline-none transition-colors ${
                      title.trim().length > 0
                        ? isTitleValid ? 'border-green-500' : 'border-red-400'
                        : theme === 'dark' ? 'border-slate-600 focus:border-blue-500' : 'border-gray-300 focus:border-blue-500'
                    } ${theme === 'dark' ? 'bg-slate-900 text-white placeholder-gray-500' : 'bg-white text-gray-900 placeholder-gray-400'}`}
                  />
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>{title.length}/120</p>
                </div>

                <div className="mb-3 md:mb-6">
                  <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    Resource Type *
                  </label>
                  <div className="relative">
                    <select
                      value={resourceCategory ?? ''}
                      onChange={e => {
                        const val = e.target.value;
                        setResourceCategory(val ? val as ResourceCategory : null);
                      }}
                      className={`w-full appearance-none px-2 md:px-4 py-1.5 md:py-3 pr-8 rounded-md md:rounded-xl border-2 text-sm md:text-base focus:outline-none transition-colors cursor-pointer ${
                        resourceCategory !== null
                          ? 'border-green-500'
                          : theme === 'dark' ? 'border-slate-600 focus:border-blue-500' : 'border-gray-300 focus:border-blue-500'
                      } ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-gray-900'}`}
                    >
                      <option value="" disabled>Select a type...</option>
                      <option value="assignments">📝 Assignments</option>
                      <option value="exams">📄 Exams</option>
                      <option value="quizzes">🎯 Quizzes</option>
                      <option value="practicals">🔬 Practicals</option>
                      <option value="general_notes">📚 General Notes</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                      <svg className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div>
                  <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    Description (Optional)
                  </label>
                  <p className={`text-xs mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Add any helpful context about the resource</p>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="e.g., Covers weeks 3-6, focuses on equilibrium and demand concepts. Includes worked examples."
                    maxLength={400}
                    className={`w-full h-20 md:h-28 px-2 md:px-4 py-1.5 md:py-3 rounded-md md:rounded-xl border-2 text-sm md:text-base resize-none focus:outline-none ${
                      theme === 'dark'
                        ? 'bg-slate-900 border-slate-600 text-white placeholder-gray-500 focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500'
                    }`}
                  />
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>{description.length}/400</p>
                </div>
              </div>

              {/* Resource Content */}
              <div id="file" data-section data-complete={isContentValid || undefined} className={sectionClass(isContentValid)}>
                <h2 className={`text-sm md:text-2xl font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Resource{' '}
                  <span className={isContentValid ? 'text-green-500' : 'text-red-500'}>*</span>
                  {isContentValid && <span className="ml-2 text-green-500">✓</span>}
                </h2>
                <p className={`text-sm mb-3 md:mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Choose the type of resource you want to share
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-6 mb-4 md:mb-6">
                  {([
                    { type: 'google_drive' as ResourceType, icon: '🔗', label: 'Google Drive', desc: 'Share a Drive link - PDFs, Docs, Sheets, Slides, or folders' },
                    { type: 'file' as ResourceType, icon: '📎', label: 'File Upload', desc: 'Upload a PDF, PPTX, DOCX, XLSX, JPG or PNG file' },
                  ] as const).map(({ type, icon, label, desc }) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setResourceType(type)}
                      className={`p-2 md:p-5 rounded-md md:rounded-xl border-2 text-left transition-all cursor-pointer ${
                        resourceType === type
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-500'
                          : theme === 'dark'
                          ? 'border-slate-600 bg-slate-800 hover:border-slate-500 hover:bg-slate-700'
                          : 'border-gray-300 bg-white hover:border-gray-400'
                      }`}
                    >
                      <div className="text-lg md:text-2xl mb-0.5 md:mb-2">{icon}</div>
                      <div className={`font-bold text-xs md:text-sm mb-0.5 md:mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{label}</div>
                      <div className={`text-xs leading-snug ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{desc}</div>
                    </button>
                  ))}
                </div>

                {resourceType === 'google_drive' && (
                  <div>
                    <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Google Drive Link *</label>
                    <p className={`text-xs mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Paste a shareable link - make sure sharing is set to &quot;Anyone with the link can view&quot;
                    </p>
                    <input
                      type="url"
                      value={driveUrl}
                      onChange={e => setDriveUrl(e.target.value)}
                      placeholder="https://drive.google.com/file/d/..."
                      className={`w-full px-2 md:px-4 py-1.5 md:py-3 rounded-md md:rounded-xl border-2 text-sm md:text-base focus:outline-none transition-colors ${
                        driveUrl.trim().length > 0
                          ? isDriveUrlValid ? 'border-green-500' : 'border-red-400'
                          : theme === 'dark' ? 'border-slate-600 focus:border-blue-500' : 'border-gray-300 focus:border-blue-500'
                      } ${theme === 'dark' ? 'bg-slate-900 text-white placeholder-gray-500' : 'bg-white text-gray-900 placeholder-gray-400'}`}
                    />
                    {driveUrl.trim().length > 0 && !isDriveUrlValid && <p className="text-red-500 text-xs mt-1">Must be a valid Google Drive or Google Docs link</p>}
                    {isDriveUrlValid && <p className="text-green-500 text-xs mt-1">✓ Valid Google Drive link</p>}
                  </div>
                )}

                {resourceType === 'file' && (
                  <div>
                    <label className={`block text-sm md:text-base font-bold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Upload File *</label>
                    <p className={`text-xs mb-2 md:mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Accepted: PDF, PPTX, DOCX, XLSX, JPG, PNG (max 20MB)
                    </p>
                    <div
                      className={`rounded-xl border-2 border-dashed transition-all duration-150 h-32 md:h-40 flex items-center justify-center ${
                        isDragging
                          ? theme === 'dark'
                            ? 'border-blue-400 bg-blue-900/30 scale-[1.01]'
                            : 'border-blue-500 bg-blue-50 scale-[1.01]'
                          : selectedFile
                          ? theme === 'dark'
                            ? 'border-green-500 bg-green-900/20'
                            : 'border-green-500 bg-green-50'
                          : theme === 'dark'
                          ? 'border-slate-600 bg-slate-900/50'
                          : 'border-gray-300 bg-gray-50'
                      }`}
                      onDragOver={e => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); }}
                      onDragEnter={e => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); }}
                      onDragLeave={e => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); }}
                      onDrop={e => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDragging(false);
                        const file = e.dataTransfer.files?.[0];
                        if (!file) return;
                        const accepted = [
                          'application/pdf',
                          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                          'application/vnd.ms-powerpoint',
                          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                          'application/msword',
                          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                          'application/vnd.ms-excel',
                          'image/jpeg',
                          'image/jpg',
                          'image/png',
                        ];
                        if (!accepted.includes(file.type)) {
                          alert('Unsupported file type. Please upload a PDF, PPTX, DOCX, XLSX, JPG or PNG file.');
                          return;
                        }
                        if (file.size > 20 * 1024 * 1024) {
                          alert('File is too large. Maximum size is 20MB.');
                          return;
                        }
                        setSelectedFile(file);
                      }}
                    >
                      {selectedFile ? (
                        <div className="flex items-center gap-3 w-full px-4 md:px-6">
                          <span className="text-2xl">📄</span>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{selectedFile.name}</p>
                            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                          <button type="button" onClick={() => setSelectedFile(null)} className="text-red-500 hover:text-red-600 text-sm font-semibold cursor-pointer shrink-0">Remove</button>
                        </div>
                      ) : isDragging ? (
                        <div className="text-center">
                          <div className="text-3xl md:text-4xl mb-1.5">📥</div>
                          <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-blue-300' : 'text-blue-600'}`}>Drop your file here!</p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <div className="text-3xl md:text-4xl mb-1.5 md:mb-2">📤</div>
                          <p className={`text-xs md:text-sm mb-2 md:mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Drag and drop or click to select a file</p>
                          <label htmlFor="fileUploadInput" className="inline-flex items-center gap-2 px-4 md:px-6 py-2 md:py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer transition-colors">
                            <span>📎</span> Upload File
                          </label>
                        </div>
                      )}
                      <input
                        id="fileUploadInput"
                        type="file"
                        accept=".pdf,.pptx,.ppt,.docx,.doc,.xlsx,.xls,.jpg,.jpeg,.png"
                        onChange={e => setSelectedFile(e.target.files?.[0] ?? null)}
                        className="hidden"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Resource Agreement */}
              <div id="agreement" data-section data-complete={guidelinesAccepted || undefined} className={`p-2 md:p-8 rounded-md md:rounded-xl mb-2 md:mb-8 border-2 transition-all ${
                guidelinesAccepted
                  ? theme === 'dark'
                    ? 'bg-green-900/20 border-green-500 shadow-lg shadow-green-500/50'
                    : 'bg-green-50 border-green-500 shadow-lg shadow-green-500/30'
                  : theme === 'dark'
                    ? 'bg-slate-800/50 border-slate-700'
                    : 'bg-gray-50 border-gray-300'
              }`}>
                <div className="flex items-center justify-between mb-2 md:mb-4">
                  <h3 className={`text-sm md:text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Resource Agreement <span className="text-red-500">*</span>
                  </h3>
                  {guidelinesAccepted && (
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
                      guidelinesAccepted ? 'accent-green-600' : 'accent-blue-600'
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
                      Your resource will be moderated to ensure it meets our community standards.
                    </p>
                  </label>
                </div>

                {/* Stay in the loop — optional email inside agreement box */}
                <div className={`mt-3 md:mt-6 pt-3 md:pt-5 border-t ${
                  theme === 'dark' ? 'border-slate-700' : 'border-gray-200'
                }`}>
                  <h4 className={`text-xs md:text-sm font-bold mb-0.5 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Stay in the loop{' '}
                    <span className={`text-xs font-normal ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>(optional)</span>
                  </h4>
                  <p className={`text-xs mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Drop your email if you&apos;d like to be included in future giveaways, prizes, or platform announcements. We&apos;ll never spam you.
                  </p>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className={`w-full px-3 py-2 rounded-lg text-sm outline-none border transition-colors ${
                      theme === 'dark'
                        ? 'bg-slate-700 border-slate-600 text-gray-200 placeholder-gray-500 focus:border-blue-500'
                        : 'bg-white border-gray-300 text-gray-800 placeholder-gray-400 focus:border-blue-500'
                    }`}
                  />
                </div>
              </div>

              {/* Validation info box */}
              {!canSubmit && !isSubmitting && (
                <div className={`p-4 rounded-lg mb-4 md:mb-6 ${
                  theme === 'dark' ? 'bg-blue-900/20 border-2 border-blue-600' : 'bg-blue-50 border-2 border-blue-400'
                }`}>
                  <div className="flex items-start gap-3">
                    <span className="text-xl">ℹ️</span>
                    <div>
                      <p className={`text-sm md:text-base font-semibold mb-1 ${theme === 'dark' ? 'text-blue-200' : 'text-blue-900'}`}>
                        To submit your resource:
                      </p>
                      <ul className={`text-sm space-y-1 ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
                        {!isVerificationComplete() && <li>&bull; Complete student verification</li>}
                        {!isNameComplete() && <li>&bull; Choose how you&apos;d like to be referred to</li>}
                        {!isTitleValid && <li>&bull; Add a resource title (min. 3 characters)</li>}
                        {!isResourceCategoryValid && <li>&bull; Select a resource type</li>}
                        {!isContentValid && (
                          <li>&bull; {resourceType === 'google_drive' ? 'Paste a valid Google Drive link' : 'Select a file to upload'}</li>
                        )}
                        {!guidelinesAccepted && <li>&bull; Accept the resource agreement</li>}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex gap-2 md:gap-4 form-actions">
                <button
                  type="button"
                  onClick={handleCancel}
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
                  disabled={!canSubmit}
                  className={`flex-1 py-2 md:py-4 px-3 md:px-6 rounded-md md:rounded-xl text-sm md:text-base font-bold transition-all ${
                    canSubmit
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

