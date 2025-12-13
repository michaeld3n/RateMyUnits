'use client';

import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Footer from '@/components/Footer';
import IntroSection from '@/components/IntroSection';
import SiteStats from '@/components/SiteStats';
import { useTheme } from '@/contexts/ThemeContext';

export default function Home() {
  const { theme } = useTheme();
  
  return (
    <div className={`min-h-screen flex flex-col overflow-x-hidden ${
      theme === 'dark' 
        ? 'bg-slate-950' 
        : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'
    }`}>
      <Header />
      <Hero />
      <IntroSection />
      <SiteStats />
      <Footer />
    </div>
  );
}
