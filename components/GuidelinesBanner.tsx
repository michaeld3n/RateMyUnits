'use client';
import { useEffect, useState } from 'react';

export default function GuidelinesBanner() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    setHidden(localStorage.getItem('guidelinesHidden') === '1');
  }, []);
  if (hidden) return null;

  return (
    <section className="mx-auto max-w-6xl px-4">
      <div className="mt-6 flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
        <span aria-hidden className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-gray-300 text-xs dark:border-zinc-700">✓</span>
        <div className="flex-1">
          <p className="text-sm text-gray-700 dark:text-zinc-200">
            Keep it fair and unit-focused, no personal attacks or PII. Reviews are moderated.
          </p>
          <a href="/guidelines" className="mt-1 inline-block text-sm font-medium text-gray-900 underline dark:text-zinc-100">
            Read full guidelines
          </a>
        </div>
        <button
          className="rounded-lg px-2 py-1 text-xs text-gray-500 hover:bg-gray-50 dark:hover:bg-zinc-800"
          onClick={() => { localStorage.setItem('guidelinesHidden','1'); setHidden(true); }}
          aria-label="Dismiss"
        >
          Dismiss
        </button>
      </div>
    </section>
  );
}
