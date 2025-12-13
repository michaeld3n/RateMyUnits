'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useTheme } from '@/contexts/ThemeContext';

interface LogoAnimationProps {
  onComplete?: () => void;
  className?: string;
}

export default function LogoAnimation({ onComplete, className = "text-2xl" }: LogoAnimationProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const leftSlotRef = useRef<HTMLDivElement>(null);
  const textWrapperRef = useRef<HTMLDivElement>(null);
  const inlineWrapperRef = useRef<HTMLSpanElement>(null);
  const inlineImgRef = useRef<HTMLImageElement>(null);
  const measureSpanRef = useRef<HTMLSpanElement>(null);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    
    // Elements
    const textWrapper = textWrapperRef.current;
    const inlineWrapper = inlineWrapperRef.current;
    const inlineImg = inlineImgRef.current;
    const leftSlot = leftSlotRef.current;
    const measureSpan = measureSpanRef.current;

    if (!textWrapper || !inlineWrapper || !inlineImg || !leftSlot || !measureSpan) return;

    // Measurements
    const fontSize = parseFloat(getComputedStyle(leftSlot).fontSize);
    const logoSizeEm = 1.3; // Target logo size in em
    const gapEm = 0.3; // Gap in em
    const totalOffsetEm = logoSizeEm + gapEm;
    
    // const slideDistance = fontSize * totalOffsetEm; // No longer needed for transform
    const targetUWidth = measureSpanRef.current?.getBoundingClientRect().width || 0;

    // Helper to finalize DOM
    const finalizeDOM = () => {
      gsap.set(leftSlot, { opacity: 1, y: 0, scale: 1 });
      // gsap.set(textWrapper, { x: slideDistance }); // Removed
      gsap.set(containerRef.current, { paddingLeft: `${totalOffsetEm}em` }); // Ensure padding is set
      
      setIsComplete(true);
      if (onComplete) onComplete();
    };

    if (prefersReducedMotion) {
      finalizeDOM();
      return;
    }

    const tl = gsap.timeline();

    // 1. Collapse Inline Image (Slower: 1s)
    tl.to(inlineImg, {
      y: -8,
      opacity: 0,
      duration: 1.0,
      ease: "power2.in"
    })
    .to(inlineWrapper, {
      width: 0,
      duration: 1.0,
      ease: "power2.inOut"
    }, "<")

    // 2. Slide Text Right (Animate Padding instead of Transform)
    .to(containerRef.current, {
      paddingLeft: `${totalOffsetEm}em`,
      duration: 1.2,
      ease: "power2.inOut"
    })

    // 3. Left Slot Drop In (Slower: 0.5s)
    .fromTo(leftSlot, 
      { y: -8, scale: 0.96, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.2)" }
    )

    // 4. Text U Restore (Slower: 0.4s)
    .call(() => {
      // Swap Image for Text "U"
      if (inlineWrapper) {
        inlineWrapper.innerHTML = "U"; 
        
        // Ensure the "U" matches the "nits.com" Blue color
        inlineWrapper.style.color = "#2563eb"; // blue-600
        
        // Reset styles for text display
        inlineWrapper.style.opacity = "0";
        inlineWrapper.style.lineHeight = "1.2"; 
        inlineWrapper.style.verticalAlign = "baseline";
      }
    })
    .to(inlineWrapper, {
      width: targetUWidth,
      duration: 0.4,
      ease: "power1.out"
    })
    .to(inlineWrapper, {
      opacity: 1,
      duration: 0.4,
      ease: "power1.out"
    }, "<")

    // 5. Finalize Clean DOM
    .call(finalizeDOM);

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  if (isComplete) {
    return (
      <div className={`flex items-center relative ${className}`} style={{ paddingLeft: '1.6em' }}>
        <div className="absolute left-0 top-0 bottom-0 flex items-center">
          <img src="/RMULogoFinale.png" alt="Logo" className="w-[1.3em] h-[1.3em] object-contain" />
        </div>
        <div className="flex items-baseline whitespace-nowrap">
          <span className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>RateMy</span>
          <span className="font-bold text-blue-600">Units.com</span>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative font-bold leading-[1.2] ${className}`} style={{ color: theme === 'dark' ? '#ffffff' : '#000000' }}>
      {/* Measurement utility */}
      <span ref={measureSpanRef} className="absolute invisible">U</span>

      {/* Left Slot: Absolute, fixed size for logo */}
      <div ref={leftSlotRef} className="absolute left-0 top-0 bottom-0 flex items-center opacity-0 z-10">
        <img src="/RMULogoFinale.png" alt="Logo" className="w-[1.3em] h-[1.3em] object-contain" />
      </div>

      {/* Text Wrapper: moves right */}
      <div ref={textWrapperRef} className="relative whitespace-nowrap flex items-baseline">
        <span className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>RateMy</span>
        <span ref={inlineWrapperRef} className="inline-block align-baseline overflow-hidden m-0 p-0 leading-none relative">
          <img ref={inlineImgRef} src="/RMULogoFinale.png" alt="Logo" className="w-[0.85em] h-[0.85em] object-contain translate-y-[0.12em]" />
        </span>
        <span className="text-blue-600">nits.com</span>
      </div>
    </div>
  );
}
