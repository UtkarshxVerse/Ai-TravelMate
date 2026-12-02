import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import DestinationCard from '../components/DestinationCard.jsx';
import ServicesSection from '../components/ServicesSection.jsx';
import { ensureGallery } from '../utils/gallery.js';
import AppIcon from '../components/AppIcon.jsx';

// Home matches the live preview, in this order ONLY:
//   1. Hero showcase (full-bleed rotating destination photos)
//   2. Plan Your Trip (planner card just below / overlapping the hero)
//   3. Our Services (shared ServicesSection preview, mint band)
//   4. Popular Destinations (tall portrait cards)
// …then the shared dark-green footer (in App.jsx).
// About Us and the full Services list live on their own pages (/about, /services).

// Consistent section header: eyebrow + heading + one intro line.
function SectionHeader({ eyebrow, title, intro, center = false, dark = false }) {
  return (
    <div className={`max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className="section-eyebrow">{eyebrow}</p>
      <h2 className={`section-title mt-2 ${dark ? '!text-white' : ''}`}>{title}</h2>
      {intro && <p className={`text-sm md:text-base leading-relaxed mt-3 ${dark ? 'text-teal-100/80' : 'text-slate-600'}`}>{intro}</p>}
    </div>
  );
}

export default function Home() {
  const [destinations, setDestinations] = useState([]);
  const nav = useNavigate();
  const [plan, setPlan] = useState({ place: '', startDate: '', travelers: 2, budget: 50000 });
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const destinationRail = useRef(null);

  useEffect(() => { api.get('/destinations').then((r) => setDestinations(r.data.slice(0, 8))).catch(() => {}); }, []);

  // Hero showcase: rotate through the featured destinations every ~4s.
  const heroSlides = destinations.slice(0, 5);
  useEffect(() => {
    if (heroSlides.length < 2 || paused) return undefined;
    const t = setInterval(() => setSlide((i) => (i + 1) % heroSlides.length), 4000);
    return () => clearInterval(t);
  }, [heroSlides.length, paused]);

  const startPlanning = (e) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (plan.place.trim()) qs.set('place', plan.place.trim());
    if (plan.startDate) qs.set('startDate', plan.startDate);
    qs.set('travelers', plan.travelers); qs.set('budget', plan.budget);
    nav(`/planner?${qs.toString()}`);
  };

  const active = heroSlides[Math.min(slide, Math.max(heroSlides.length - 1, 0))];
  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div>
      {/* ================= 1. Hero showcase (full-bleed, like the preview) ================= */}
      <section className="relative overflow-hidden bg-teal-950 text-white">
        {heroSlides.map((d, i) => {
          const img = ensureGallery(d, 'destination')[0];
          return img ? (
            <img key={d._id || d.name} src={img} alt={i === slide ? `${d.name}, ${d.country}` : ''} aria-hidden={i !== slide}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1200ms] ease-out ${i === slide ? 'opacity-100 ken-burns' : 'opacity-0'}`}
              loading={i === 0 ? 'eager' : 'lazy'} draggable={false} />
          ) : null;
        })}
        <div className="absolute inset-0 bg-gradient-to-r from-teal-950/65 via-teal-950/20 to-teal-950/5 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-teal-950/75 via-transparent to-teal-950/15 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 min-h-[580px] md:min-h-[680px] flex flex-col justify-end pb-28 md:pb-32 pt-20">
          <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-teal-300 shadow-[0_0_12px_rgba(94,234,212,.9)]" />
            A more thoughtful way to travel
          </div>
          <p className="font-script text-3xl md:text-4xl text-teal-200 gallery-fade flex items-center gap-2" key={`s-${slide}`}><AppIcon name="sparkle" className="h-7 w-7 brightness-0 invert" />plan anywhere on earth</p>
          {active ? (
            <>
              <h1 className="mt-2 text-5xl sm:text-6xl xl:text-7xl font-black leading-[1.02] tracking-tight gallery-fade" key={`t-${slide}`}>
                {active.name}
              </h1>
              <p className="mt-3 text-base md:text-lg text-white/85 max-w-xl gallery-fade" key={`d-${slide}`}>
                {active.country}{active.rating ? ` · ${active.rating} rating` : ''} — make room for the places, moments and people that make a trip yours.
              </p>
            </>
          ) : (
            <>
              <h1 className="mt-2 text-5xl sm:text-6xl xl:text-7xl font-black leading-[1.02] tracking-tight">
                Your next trip,<br />planned in minutes.
              </h1>
              <p className="mt-3 text-base md:text-lg text-white/85 max-w-xl">Goa? Kyoto? A village in the hills? If it exists on a map, TravelMate can plan it.</p>
            </>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/explore" className="btn !bg-teal-500 hover:!bg-teal-600 !px-7 !py-3 !text-base !font-bold shadow-lift">Explore destinations <span aria-hidden="true">→</span></Link>
            <Link to="/planner" className="btn border border-white/40 !bg-white/10 !px-6 !py-3 !text-base text-white shadow-none backdrop-blur hover:!bg-white/20">Build my itinerary</Link>
            {heroSlides.length > 1 && (
              <span className="text-sm font-bold tracking-[0.2em] text-white/85" aria-label={`Slide ${slide + 1} of ${heroSlides.length}`}>
                {pad(slide + 1)} <span className="text-white/50">/ {pad(heroSlides.length)}</span>
              </span>
            )}
          </div>
          {heroSlides.length > 1 && (
            <div className="absolute bottom-6 right-4 sm:right-6 flex items-center gap-2 rounded-full border border-white/15 bg-black/20 p-2 backdrop-blur-md" aria-label="Featured destination carousel">
              <button type="button" aria-label="Previous destination" onClick={() => setSlide((i) => (i - 1 + heroSlides.length) % heroSlides.length)} className="flex h-8 w-8 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15" title="Previous destination">‹</button>
              <button type="button" aria-label={paused ? 'Play destination carousel' : 'Pause destination carousel'} aria-pressed={paused} onClick={() => setPaused((value) => !value)} className="flex h-8 w-8 items-center justify-center rounded-full text-sm text-white/90 transition hover:bg-white/15">{paused ? '▶' : 'Ⅱ'}</button>
              <div className="mx-1 flex items-center gap-1.5">
                {heroSlides.map((d, i) => (
                  <button key={d._id || d.name} type="button" aria-label={`Show ${d.name}`} aria-current={i === slide}
                    onClick={() => setSlide(i)}
                    className={`h-2 rounded-full transition-all duration-300 ${i === slide ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'}`} />
                ))}
              </div>
              <button type="button" aria-label="Next destination" onClick={() => setSlide((i) => (i + 1) % heroSlides.length)} className="flex h-8 w-8 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15" title="Next destination">›</button>
            </div>
          )}
        </div>
      </section>

      {/* ================= 2. Plan Your Trip (planner card overlapping the hero) ================= */}
      <section id="plan" className="scroll-mt-24 bg-white">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <form onSubmit={startPlanning} className="relative z-20 -mt-14 bg-white rounded-[1.75rem] shadow-lift border border-teal-900/5 p-5 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center"><AppIcon name="ai" className="h-5 w-5" /></span>
              <h2 className="font-extrabold text-teal-950">Plan Your Trip</h2>
              <span className="font-script text-2xl text-teal-600 ml-1">with AI</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_0.8fr_1fr_auto]">
              <label className="block min-w-0"><span className="field-label">Where to?</span>
                <input className="input" placeholder="Any place: Kyoto, Munnar, Reykjavik…" value={plan.place} onChange={(e) => setPlan({ ...plan, place: e.target.value })} />
                {!plan.place && destinations.length > 0 && <div className="mt-2 flex flex-wrap items-center gap-1.5"><span className="mr-1 text-[11px] text-slate-400">Try:</span>{destinations.slice(0, 3).map((destination) => <button key={destination._id} type="button" onClick={() => setPlan({ ...plan, place: destination.name })} className="rounded-full border border-teal-900/10 px-2.5 py-1 text-[11px] font-semibold text-teal-700 transition hover:border-teal-500 hover:bg-teal-50">{destination.name}</button>)}</div>}
              </label>
              <label className="block"><span className="field-label">Start date</span>
                <input type="date" className="input" value={plan.startDate} onChange={(e) => setPlan({ ...plan, startDate: e.target.value })} />
              </label>
              <label className="block"><span className="field-label">Travellers</span>
                <input type="number" min="1" max="30" className="input" value={plan.travelers} onChange={(e) => setPlan({ ...plan, travelers: e.target.value })} />
              </label>
              <label className="block"><span className="field-label">Budget (₹ total)</span>
                <input type="number" min="1000" step="500" className="input" value={plan.budget} onChange={(e) => setPlan({ ...plan, budget: e.target.value })} />
              </label>
              <div className="flex items-end">
                <button className="btn btn-accent w-full lg:w-auto !py-3 whitespace-nowrap">Generate itinerary →</button>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3 flex items-start gap-1.5"><AppIcon name="world" className="h-4 w-4 mt-0.5" /><span>Not limited to a list — search any place on Earth, or describe a trip (“peaceful romantic beach under budget”) over in <Link to="/explore" className="text-teal-700 font-semibold">Explore</Link>.</span></p>
          </form>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-2">
          <div className="grid gap-4 border-b border-teal-900/10 pb-8 sm:grid-cols-3">
            <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50"><AppIcon name="world" className="h-6 w-6" /></span><div><h3 className="text-sm font-bold text-teal-950">Go beyond the usual list</h3><p className="mt-1 text-xs leading-relaxed text-slate-500">Search for a place anywhere in the world.</p></div></div>
            <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50"><AppIcon name="compass" className="h-6 w-6" /></span><div><h3 className="text-sm font-bold text-teal-950">Make the plan your own</h3><p className="mt-1 text-xs leading-relaxed text-slate-500">Shape your days around your budget and pace.</p></div></div>
            <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50"><AppIcon name="handshake" className="h-6 w-6" /></span><div><h3 className="text-sm font-bold text-teal-950">Keep everyone in sync</h3><p className="mt-1 text-xs leading-relaxed text-slate-500">Plan together and keep shared costs clear.</p></div></div>
          </div>
        </div>
      </section>

      {/* ================= 3. Our Services (mint band) ================= */}
      <ServicesSection preview />

      {/* ================= 4. Popular Destinations (portrait cards) ================= */}
      <section id="destinations" className="scroll-mt-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader eyebrow="Destinations" title="Popular Destinations"
              intro="Featured examples to get you started — you can search and plan any place in the world from the planner above." />
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Scroll destinations left" onClick={() => destinationRail.current?.scrollBy({ left: -320, behavior: 'smooth' })} className="hidden h-10 w-10 items-center justify-center rounded-full border border-teal-900/15 text-teal-800 transition hover:bg-teal-50 sm:flex">←</button>
              <button type="button" aria-label="Scroll destinations right" onClick={() => destinationRail.current?.scrollBy({ left: 320, behavior: 'smooth' })} className="hidden h-10 w-10 items-center justify-center rounded-full border border-teal-900/15 text-teal-800 transition hover:bg-teal-50 sm:flex">→</button>
              <Link to="/explore" className="btn btn-outline shrink-0">Browse all →</Link>
            </div>
          </div>
          <div ref={destinationRail} className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-5 sm:mx-0 sm:mt-9 sm:px-0 sm:pb-6 [scrollbar-width:thin]">
            {destinations.map((d) => <div key={d._id} className="w-[82vw] max-w-[300px] shrink-0 snap-start sm:w-[280px] lg:w-[calc((100%-3rem)/4)] lg:max-w-none"><DestinationCard d={d} compact /></div>)}
          </div>
        </div>
      </section>
    </div>
  );
}
