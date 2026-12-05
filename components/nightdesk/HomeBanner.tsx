"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { backgroundImages } from "@/contexts/BackgroundContext";
import { campusPhotos } from "@/lib/campus-photos";
import LiveTotals from "./LiveTotals";
import { CatalogueSearch } from "./CatalogueSearch";

// Rotating end of the headline. The first entry is what reduced-motion visitors see.
const HEADLINE_ENDINGS = [
  "next unit.",
  "study notes.",
  "electives.",
  "major.",
  "exam prep.",
];

const firstSlide = backgroundImages.indexOf(campusPhotos.usyd);
const slideIndex = (index: number) =>
  (index + backgroundImages.length) % backgroundImages.length;

export default function HomeBanner({ aside, unitCount, reviewCount, resourceCount }: { aside?: ReactNode; unitCount: number; reviewCount: number; resourceCount: number }) {
  const [index, setIndex] = useState(firstSlide);
  const [playing, setPlaying] = useState(false);
  const [previous, setPrevious] = useState(firstSlide);
  const [ending, setEnding] = useState(0);
  function changeSlide(step: number) {
    setPrevious(index);
    setIndex(slideIndex(index + step));
  }
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setEnding((n) => (n + 1) % HEADLINE_ENDINGS.length),
      2600,
    );
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setPrevious(index);
      setIndex(slideIndex(index + 1));
    }, 8000);
    return () => clearTimeout(timer);
  }, [index, playing]);

  return (
    <section className="landing-hero" aria-labelledby="home-title">
      <div className="landing-photos" aria-hidden="true">
        {backgroundImages.map(
          (src, i) =>
            (i === index || i === previous || i === slideIndex(index + 1)) && (
              <Image
                key={src}
                src={src}
                alt=""
                fill
                sizes="100vw"
                preload={i === firstSlide}
                loading={i === firstSlide ? "eager" : undefined}
                fetchPriority={i === firstSlide ? "high" : undefined}
                className={i === index ? "current" : ""}
                style={{ animationPlayState: playing ? "running" : "paused" }}
              />
            ),
        )}
      </div>
      <div className="landing-content">
        <div className="landing-main">
        <div className="landing-intro">
          <div className="landing-brand">
            <img src="/rmu-mark-120.webp" width="60" height="60" alt="" />
            RateMyUnits
          </div>
          <h1 id="home-title" aria-label="Discover your next unit.">
            Discover your
            <br />
            <em key={ending} className="headline-ending" aria-hidden="true">
              {HEADLINE_ENDINGS[ending]}
            </em>
          </h1>
          <p>
            Browse student reviews and free cheatsheets, notes and study guides
            for universities across Australia and New Zealand.
          </p>
          <div className="landing-search">
            <CatalogueSearch />
          </div>
          <div className="landing-actions">
            <Link href="/explore">
              Find your university
            </Link>
            <a href="#study-resources">
              Find Free Study Notes
            </a>
            <a href="#student-activity">
              Latest reviews <ArrowDown size={16} />
            </a>
          </div>
        </div>
        {aside && <div className="landing-aside">{aside}</div>}
        </div>
        <div className="landing-bottom">
          <LiveTotals unitCount={unitCount} reviewCount={reviewCount} resourceCount={resourceCount} />
          <div
            className="photo-controls"
            role="group"
            aria-label="Campus photographs"
          >
            <button
              type="button"
              aria-label="Previous campus photo"
              onClick={() => changeSlide(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              aria-label={
                playing ? "Pause campus photos" : "Play campus photos"
              }
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <button
              type="button"
              aria-label="Next campus photo"
              onClick={() => changeSlide(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
