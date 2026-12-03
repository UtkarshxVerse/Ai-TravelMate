import { Link } from 'react-router-dom';
import AppIcon from './AppIcon.jsx';

// Our Services — shared by Home (preview) and the standalone /services page.
// Single source of truth: every card links to the real page/feature that does the job.
// Edit the copy here and both places update together — do not copy-paste this list elsewhere.
export const SERVICES = [
  { icon: 'ai', title: 'AI Itinerary Planning', text: 'A day-by-day plan built from your destination, dates, interests and pace — with timed activities and honest per-day costs.', to: '/planner', cta: 'Open the AI Planner' },
  { icon: 'budget', title: 'Budget Planning', text: 'You set the total in ₹. Every plan breaks it into stay, food, transport and activities, and is built to respect that number.', to: '/planner', cta: 'Plan around a budget' },
  { icon: 'flight', title: 'Flight Booking Search', text: 'Search round-trip or one-way flight options by route, dates, traveller count and cabin class through Google Flights.', to: '/flights', cta: 'Search flights' },
  { icon: 'users', title: 'Group Trips & Expense Splitting', text: 'Travel with friends or family, record shared spends as you go, and let the splitter work out exactly who owes whom at the end.', to: '/trips', cta: 'See My Trips' },
  { icon: 'hotel', title: 'Hotel & Destination Recommendations', text: 'Stays and places scored against your budget, interests and season — with the reasons shown, not just a ranked list.', to: '/hotels', cta: 'Browse stays' },
  { icon: 'weather', title: 'Weather-Aware Planning', text: 'Plans are checked against the forecast for your dates. If rain is coming, outdoor activities are swapped for indoor alternatives.', to: '/planner', cta: 'Try weather-aware planning' },
  { icon: 'map', title: 'Interactive Maps & Reviews', text: 'Every stop pinned on one map in visiting order, plus ratings and reviews from travellers for destinations and hotels.', to: '/explore', cta: 'Explore the map & places' },
];

// Renders the "Our Services" heading + the 6 service cards.
// - preview (Home): H2 heading, section id="services", alternating white background,
//   and a "View all services" button linking to the detailed standalone page.
// - default (Services page): H1 heading; the page adds its own intro/CTA content around it.
export default function ServicesSection({ preview = false }) {
  return (
    <section id={preview ? 'services' : undefined} className={`${preview ? 'bg-teal-50 scroll-mt-24' : 'bg-white'} border-y border-teal-900/5`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="max-w-2xl">
          <p className="section-eyebrow">Our Services</p>
          {preview ? (
            <h2 className="section-title mt-2">Everything you need to plan one good trip</h2>
          ) : (
            <h1 className="section-title mt-2 !text-3xl md:!text-4xl">Everything you need to plan one good trip</h1>
          )}
          <p className="text-sm md:text-base leading-relaxed mt-3 text-slate-600">Six services, all inside the same app and all working on the same trip — plan it, budget it, share it, and settle it without switching tools.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
          {SERVICES.map((s) => (
            <div key={s.title} className="card card-hover flex flex-col">
              <span className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center"><AppIcon name={s.icon} className="h-7 w-7" /></span>
              {preview ? (
                <h3 className="font-bold text-teal-950 mt-4">{s.title}</h3>
              ) : (
                <h2 className="font-bold text-teal-950 mt-4">{s.title}</h2>
              )}
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed flex-1">{s.text}</p>
              <Link to={s.to} className="mt-4 text-sm font-bold text-teal-700 hover:text-teal-900">{s.cta} →</Link>
            </div>
          ))}
        </div>
        {preview && (
          <div className="mt-10 text-center">
            <Link to="/services" className="btn btn-outline !px-6 !py-3">View all services →</Link>
          </div>
        )}
      </div>
    </section>
  );
}
