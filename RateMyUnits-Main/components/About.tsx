'use client';

import { useTheme } from '@/contexts/ThemeContext';

export default function About() {
  const { theme } = useTheme();

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gradient-to-br from-cyan-50 via-purple-50 to-pink-50'}`}>
      <div className="max-w-7xl mx-auto px-8 lg:px-16 py-20">
        
        {/* Empty space - ready for content */}
        
      </div>
    </div>
  );
}
