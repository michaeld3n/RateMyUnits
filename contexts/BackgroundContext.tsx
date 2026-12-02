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
export const backgroundImages = [
  '/images/universities/img-1.jpg',
  '/images/universities/img-2.jpg',
  '/images/universities/img-4.jpg',
  '/images/universities/img-5.jpg',
  '/images/universities/img-7.jpg',
  '/images/universities/img-8.jpg',
  '/images/universities/img-9.jpg',
  '/images/universities/img-11.jpg',
  '/images/universities/img-12.jpg',
  '/images/universities/img-13.jpg',
  '/images/universities/img-14.jpg',
  '/images/universities/img-15.jpg',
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

    // Start cycling immediately
    const intervalId = setInterval(() => {
      setCurrentImageIndex((prevIndex) => {
        // Safety check
        if (prevIndex >= backgroundImages.length) return 0;

        let newIndex;
        do {
          newIndex = Math.floor(Math.random() * backgroundImages.length);
        } while (newIndex === prevIndex && backgroundImages.length > 1);
        return newIndex;
      });
    }, 10000);

    return () => {
      clearInterval(intervalId);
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
