"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Pause, Play, ThumbsUp } from "lucide-react";
import ScoreStars from "./ScoreStars";

export type CarouselReview = {
  id: string;
  href: string;
  code: string;
  unitName: string;
  campus: string;
  rating: number;
  text: string;
  likes: number;
  author: string;
};

// One review at a time. Every few seconds the card slides up and the next one
// rises into place. Controls appear only on hover / keyboard focus; touch users
// can swipe up or down. Auto-play stops for reduced motion and hidden tabs.
export default function ReviewCarousel({ reviews }: { reviews: CarouselReview[] }) {
  const count = reviews.length;
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const touchY = useRef<number | null>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  const go = (step: 1 | -1) => {
    setDirection(step);
    setPrevious(index);
    setIndex((i) => (i + step + count) % count);
  };

  useEffect(() => {
    if (!playing || hovered) return;
    const timer = setTimeout(() => {
      if (document.visibilityState === "visible") go(1);
    }, 5200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, playing, hovered]);

  const card = (r: CarouselReview, state: string) => (
    <Link key={r.id + state} href={r.href} className={`hero-review ${state}`} tabIndex={state === "is-leaving" ? -1 : 0} aria-hidden={state === "is-leaving" || undefined}>
      <span className="hero-review-label">
        <ThumbsUp aria-hidden="true" size={13} /> {r.likes} found this helpful
      </span>
      <span className="hero-review-unit">
        <strong>{r.code}</strong> · {r.campus}
      </span>
      <span className="hero-review-name">{r.unitName}</span>
      <ScoreStars rating={r.rating} />
      <p>“{r.text}”</p>
      <span className="hero-review-author">— {r.author}</span>
    </Link>
  );

  return (
    <div
      className={`hero-reviews dir-${direction > 0 ? "down" : "up"}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Most helpful student reviews"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); go(1); }
        if (e.key === "ArrowUp") { e.preventDefault(); go(-1); }
      }}
      onTouchStart={(e) => (touchY.current = e.touches[0].clientY)}
      onTouchEnd={(e) => {
        if (touchY.current === null) return;
        const dy = e.changedTouches[0].clientY - touchY.current;
        touchY.current = null;
        if (Math.abs(dy) > 40) go(dy < 0 ? 1 : -1);
      }}
    >
      <p className="hero-reviews-title">Most helpful reviews</p>
      <div className="hero-reviews-stage">
        {previous !== null && previous !== index && card(reviews[previous], "is-leaving")}
        {card(reviews[index], "is-current")}
      </div>
      <div className="hero-reviews-controls">
        <button type="button" onClick={() => go(-1)} aria-label="Previous review"><ChevronUp size={16} /></button>
        <span aria-live="polite">{index + 1} / {count}</span>
        <button type="button" onClick={() => go(1)} aria-label="Next review"><ChevronDown size={16} /></button>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause reviews" : "Play reviews"}>
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
      </div>
    </div>
  );
}
