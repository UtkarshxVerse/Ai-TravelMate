import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ensureGallery } from '../utils/gallery.js';
import AppIcon from './AppIcon.jsx';

/**
 * Auto-rotating hero carousel for the Home page — no external libraries.
 *
 * Built from the featured destinations: each slide uses the destination's
 * first gallery image, cross-fades every `interval` ms, pauses on hover,
 * and supports arrows, dot navigation and keyboard (← / → when focused).
 * Clicking a slide goes to that destination (or, with `ctaTo`, the planner).
 *
 * Props: destinations[] (required), interval (default 5000),
 *        heightClass (default h-[420px])
 */
export default function HeroCarousel({ destinations = [], interval = 5000, heightClass = 'h-[420px]' }) {
  const nav = useNavigate();
  const slides = destinations
    .filter((d) => d && (d.images?.length || d.name))
    .slice(0, 6)
    .map((d) => ({
      id: d._id,
      name: d.name,
      country: d.country,
      tagline: d.description,
      rating: d.rating,
      image: ensureGallery(d, 'destination')[0],
      to: d._id ? `/destination/${d._id}` : '/explore',
      plannerTo: d._id ? `/planner?destination=${d._id}` : '/planner',
    }));

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);

  const goTo = useCallback((i) => setIdx(((i % slides.length) + slides.length) % slides.length), [slides.length]);
  const next = useCallback(() => goTo(idx + 1), [goTo, idx]);
  const prev = useCallback(() => goTo(idx - 1), [goTo, idx]);

  useEffect(() => {
    if (paused || slides.length < 2) return undefined;
    timer.current = setInterval(() => setIdx((i) => (i + 1) % slides.length), interval);
    return () => clearInterval(timer.current);
  }, [paused, slides.length, interval]);

  if (!slides.length) return null;
  const slide = slides[idx];

  return (
    <section
      className={`relative overflow-hidden rounded-[2rem] text-white shadow-lift ${heightClass} group`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Featured destinations"
      onKeyDown={(e) => { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); }}
    >
      {/* Cross-fading slides (all mounted, active one opaque) */}
      {slides.map((s, i) => (
        <img
          key={s.id || s.name}
          src={s.image}
          alt={i === idx ? `${s.name}, ${s.country}` : ''}
          aria-hidden={i !== idx}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-[1200ms] ease-out ${
            i === idx ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
          }`}
          loading={i === 0 ? 'eager' : 'lazy'}
          draggable={false}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10 pointer-events-none" />

      {/* Copy + CTAs (clickable slide area goes to the destination) */}
      <div className="relative z-10 h-full flex flex-col justify-end p-8 md:p-12 max-w-3xl">
        <p className="text-xs md:text-sm uppercase tracking-[0.2em] text-white/80 gallery-fade" key={`k-${idx}`}>
          <span className="inline-flex items-center gap-1">Featured destination {slide.rating ? <><AppIcon name="star" className="h-4 w-4" />{slide.rating}</> : ''}</span>
        </p>
        <button type="button" onClick={() => nav(slide.to)} className="text-left mt-1" aria-label={`Explore ${slide.name}`}>
          <h1 className="text-3xl md:text-5xl font-bold gallery-fade hover:underline decoration-white/40 underline-offset-4" key={`t-${idx}`}>
            {slide.name}{slide.country ? `, ${slide.country}` : ''}
          </h1>
        </button>
        <p className="mt-3 text-white/90 line-clamp-2 gallery-fade" key={`d-${idx}`}>{slide.tagline}</p>
        <div className="flex flex-wrap gap-3 mt-6">
          <button type="button" className="bg-white text-teal-700 px-5 py-2.5 rounded-full font-bold hover:scale-[1.03] active:scale-95 transition-transform"
            onClick={() => nav(slide.plannerTo)}><span className="inline-flex items-center gap-2"><AppIcon name="ai" className="h-5 w-5" />Plan with AI</span></button>
          <button type="button" className="bg-white/20 hover:bg-white/30 px-5 py-2.5 rounded-full font-medium backdrop-blur transition-colors"
            onClick={() => nav(slide.to)}>Explore {slide.name}</button>
        </div>
      </div>

      {/* Arrows */}
      {slides.length > 1 && (
        <>
          <button type="button" aria-label="Previous destination"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/65 text-white text-xl flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
            onClick={prev}>‹</button>
          <button type="button" aria-label="Next destination"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/65 text-white text-xl flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
            onClick={next}>›</button>

          {/* Progress dots */}
          <div className="absolute bottom-5 right-6 md:right-10 z-20 flex gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id || s.name}
                type="button"
                aria-label={`Go to ${s.name}`}
                aria-current={i === idx}
                onClick={() => goTo(i)}
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  i === idx ? 'w-8 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
