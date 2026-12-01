import { Link } from 'react-router-dom';

// About facts — true product facts only, no invented numbers.
// (Moved here from Home.jsx: About Us is a standalone page at /about.)
const FACTS = [
  ['Any place worldwide', 'Search & planning coverage'],
  ['Day-by-day AI plans', 'Timed, costed itineraries'],
  ['Group expense splitting', 'Automatic who-owes-whom'],
  ['₹-first budgeting', 'Plans built around your total'],
];

export default function About() {
  return (
    <div>
      {/* ================= About Us ================= */}
      <section className="bg-white border-b border-teal-900/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-10 items-start">
            <div>
              <div className="max-w-2xl">
                <p className="section-eyebrow">About Us</p>
                <h1 className="section-title mt-2 !text-3xl md:!text-4xl">A small tool with one job: better-planned trips</h1>
                <p className="text-sm md:text-base leading-relaxed mt-3 text-slate-600">AI TravelMate is an AI travel planning platform that helps travellers turn an idea — a place, some dates and a budget — into a practical, day-by-day trip plan.</p>
              </div>
              <div className="text-sm md:text-base text-slate-600 leading-relaxed mt-5 space-y-4">
                <p>We started from a familiar problem: planning a trip meant juggling blogs, maps, spreadsheets and group chats, and the money conversation usually happened after the money was spent. TravelMate brings those pieces into one place — itinerary, budget, group and expenses — for solo travellers, families and groups of friends, in India and anywhere in the world.</p>
                <p><b className="text-teal-950">Our mission</b> is simple: make a well-planned trip something anyone can put together in minutes, at a cost they chose in advance — without needing a travel agent, and without pretending a famous-places list is the whole world.</p>
                <p><b className="text-teal-950">What makes it different:</b> planning starts from your budget, not from a package; group expense splitting is built in, not bolted on; plans react to the weather forecast; search covers any place on Earth, not just destinations we pre-loaded; and the AI plan is only a first draft — yours to edit, not a locked package.</p>
              </div>
            </div>
            <div className="space-y-5">
              <dl className="grid grid-cols-2 gap-4">
                {FACTS.map(([v, l]) => (
                  <div key={l} className="card">
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">{l}</dt>
                    <dd className="text-lg font-extrabold text-teal-900 mt-1.5 leading-snug">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="card !bg-teal-50/60">
                <h2 className="font-bold text-teal-950">What the AI does — and doesn't do</h2>
                <ul className="text-sm text-slate-600 leading-relaxed mt-2.5 space-y-2 list-disc pl-5">
                  <li>It drafts itineraries, estimates costs and suggests stays and activities from your inputs and traveller ratings.</li>
                  <li>It does not book flights, hotels or tickets, and it does not take payments.</li>
                  <li>Prices and timings are planning estimates — please confirm them with the provider before you travel.</li>
                  <li>Recommendations are scored from your inputs and traveller ratings — we do not sell placements or bookings.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Bottom CTA ================= */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="rounded-[1.75rem] bg-gradient-to-r from-teal-700 to-teal-900 text-white p-8 md:p-10 flex flex-col md:flex-row md:items-center gap-6 shadow-lift">
            <div className="flex-1">
              <h2 className="text-2xl font-extrabold">See what TravelMate can plan for you</h2>
              <p className="text-teal-100/85 text-sm mt-1.5">Start with our services, or jump straight into the AI Planner.</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/services" className="btn btn-outline !px-6 !py-3 !text-base">Our services</Link>
              <Link to="/planner" className="btn btn-accent !px-6 !py-3 !text-base">Plan my trip →</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
