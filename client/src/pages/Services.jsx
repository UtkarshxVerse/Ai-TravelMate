import { Link } from 'react-router-dom';
import ServicesSection from '../components/ServicesSection.jsx';

// Services is a standalone page at /services.
// The heading + 6 service cards live in the shared ServicesSection component
// (also used as the preview section on Home) — see components/ServicesSection.jsx
// for the single SERVICES list; this page adds the bottom CTA around it.
export default function Services() {
  return (
    <div>
      {/* ================= Our Services ================= */}
      <ServicesSection />

      {/* ================= Bottom CTA ================= */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="rounded-[1.75rem] bg-gradient-to-r from-teal-700 to-teal-900 text-white p-8 md:p-10 flex flex-col md:flex-row md:items-center gap-6 shadow-lift">
            <div className="flex-1">
              <h2 className="text-2xl font-extrabold">Ready to try them on a real trip?</h2>
              <p className="text-teal-100/85 text-sm mt-1.5">Give TravelMate a place and a budget — get a day-by-day plan back.</p>
            </div>
            <Link to="/planner" className="btn btn-accent !px-6 !py-3 !text-base shrink-0">Plan my trip →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
