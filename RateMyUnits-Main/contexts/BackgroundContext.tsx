'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface BackgroundContextType {
  currentImageIndex: number;
  backgroundImages: string[];
  backgroundEnabled: boolean;
  toggleBackground: () => void;
}

const BackgroundContext = createContext<BackgroundContextType | undefined>(undefined);

// Move backgroundImages outside component to prevent re-creation on every render
// Now using locally stored images for faster loading
const backgroundImages = [
  '/images/universities/img-1.jpg',
  '/images/universities/img-2.jpg',
  '/images/universities/img-3.jpg',
  '/images/universities/img-4.jpg',
  '/images/universities/img-5.jpg',
  // img-6.jpg is corrupted (HTML file, not JPG) - removed from rotation
  '/images/universities/img-7.jpg',
  '/images/universities/img-8.jpg',
  '/images/universities/img-9.jpg',
  '/images/universities/img-10.jpg',
  '/images/universities/img-11.jpg',
  '/images/universities/img-12.jpg',
  '/images/universities/img-13.jpg',
  '/images/universities/img-14.jpg',
  '/images/universities/img-15.jpg',
  '/images/universities/img-16.jpg',
  '/images/universities/img-17.jpg',
];

export function BackgroundProvider({ children }: { children: ReactNode }) {

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [backgroundEnabled, setBackgroundEnabled] = useState(true);

  const toggleBackground = () => {
    setBackgroundEnabled(prev => !prev);
  };

  useEffect(() => {
    // Set random initial image on mount
    const initialIndex = Math.floor(Math.random() * backgroundImages.length);
    setCurrentImageIndex(initialIndex);

    let intervalId: NodeJS.Timeout | null = null;

    // Wait 10 seconds before starting to cycle (so initial image shows for full duration)
    const timeout = setTimeout(() => {
      // Start cycling every 10 seconds after the initial delay
      intervalId = setInterval(() => {
        setCurrentImageIndex((prevIndex) => {
          let newIndex;
          do {
            newIndex = Math.floor(Math.random() * backgroundImages.length);
          } while (newIndex === prevIndex && backgroundImages.length > 1);
          return newIndex;
        });
      }, 10000);
    }, 10000);

    return () => {
      clearTimeout(timeout);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <BackgroundContext.Provider value={{ currentImageIndex, backgroundImages, backgroundEnabled, toggleBackground }}>
      {children}
    </BackgroundContext.Provider>
  );
}

export function useBackground() {
  const context = useContext(BackgroundContext);
  if (context === undefined) {
    throw new Error('useBackground must be used within a BackgroundProvider');
  }
  return context;
}
