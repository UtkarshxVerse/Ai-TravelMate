import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { tripsApi } from '../api/client';
import { useTripExpenses, TripExpensesSection } from '../components/ExpenseSplitter.jsx';
import AppIcon from '../components/AppIcon.jsx';

// Trip Expenses is its own page at /expenses (linked from the header bar).
// Pick any of your trips — or arrive pre-selected via /expenses?trip=<id>
// (Trip Detail links here that way) — and record/view that trip's expenses.
// The expenses UI itself is the shared TripExpensesSection + useTripExpenses
// hook from ExpenseSplitter.jsx; nothing about the expense logic is
// duplicated here. Splitting/settling stays on the Trip Detail page (#split).
export default function TripExpenses() {
  const [params] = useSearchParams();
  const [trips, setTrips] = useState([]);
  const [selectedId, setSelectedId] = useState(params.get('trip') || '');

  useEffect(() => { tripsApi.list().then(r => setTrips(Array.isArray(r.data) ? r.data : [])).catch(() => {}); }, []);

  // Deep link support: /expenses?trip=<id> preselects that trip.
  useEffect(() => { const t = params.get('trip'); if (t) setSelectedId(t); }, [params]);

  // Default to the first trip once the list loads (unless a deep link chose one).
  useEffect(() => { if (!selectedId && trips.length) setSelectedId(trips[0]._id); }, [trips, selectedId]);

  // One shared expenses fetch for the selected trip (same hook Trip Detail
  // uses for its Split section — add/list/delete/total/category all included).
  const expenseData = useTripExpenses(selectedId);
  const selected = trips.find(t => t._id === selectedId);

  return (
    <div className="page-wrap">
      <p className="section-eyebrow">Track spends</p>
      <h1 className="section-title mt-1.5 flex items-center gap-2"><AppIcon name="receipt" />Trip Expenses</h1>
      <p className="text-sm text-slate-500 mt-2 max-w-2xl">Record and review the spends for any of your trips — what it was, which category, who paid and how much. Splitting and settling up stays on each trip's own page.</p>

      {trips.length === 0 ? (
        <div className="card mt-8">
          <h2 className="font-bold text-teal-950">No trips yet</h2>
          <p className="text-sm text-slate-500 mt-1.5">Expenses belong to a trip, so plan your first trip and its spends will show up here.</p>
          <Link to="/planner" className="btn btn-accent mt-4">Plan a trip with AI →</Link>
        </div>
      ) : (
        <>
          {/* Trip selector — your trips as selectable cards */}
          <h2 className="font-bold text-teal-950 mt-10 mb-3">Choose a trip</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {trips.map(t => (
              <button key={t._id} type="button" onClick={() => setSelectedId(t._id)} aria-pressed={t._id === selectedId}
                className={`card text-left transition-shadow ${t._id === selectedId ? '!ring-2 !ring-teal-600 shadow-lift' : 'card-hover'}`}>
                <span className="font-bold text-teal-950 block">{t.title}</span>
                <span className="text-sm text-slate-500 block mt-0.5">{t.destination?.name || t.customDestination || 'Destination'} • ₹{t.budget} • {t.travelers} travelers</span>
                {t._id === selectedId && <span className="chip mt-2.5">Selected</span>}
              </button>
            ))}
          </div>

          {selected && (
            <div className="flex flex-wrap items-center gap-3 mt-10">
              <p className="text-sm text-slate-500">Showing expenses for <b className="text-teal-950">{selected.title}</b></p>
              <Link to={`/trips/${selected._id}#split`} className="btn btn-outline !py-2">View Split &amp; Settle Up for this trip →</Link>
            </div>
          )}

          {/* The shared expenses section: add/list/delete, total, spend-by-category */}
          {selectedId && <TripExpensesSection data={expenseData} />}
        </>
      )}
    </div>
  );
}
