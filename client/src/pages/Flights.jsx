import { useEffect, useState } from 'react';
import api from '../api/client';

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatPrice(price, currency) {
  if (price == null) return 'Price unavailable';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(price);
  } catch {
    return `${currency} ${price.toLocaleString()}`;
  }
}

function formatTime(value) {
  if (!value) return 'Time unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function formatDuration(minutes) {
  if (!minutes) return 'Duration unavailable';
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours ? `${hours}h ` : ''}${remainder ? `${remainder}m` : ''}`.trim();
}

export default function Flights() {
  const [tripType, setTripType] = useState('round');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departDate, setDepartDate] = useState(() => dateOffset(1));
  const [returnDate, setReturnDate] = useState(() => dateOffset(8));
  const [adults, setAdults] = useState(1);
  const [cabinClass, setCabinClass] = useState('ECONOMY');
  const [flights, setFlights] = useState([]);
  const [summary, setSummary] = useState(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [fromSuggestions, setFromSuggestions] = useState([]);
  const [toSuggestions, setToSuggestions] = useState([]);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);

  useEffect(() => {
    const query = from.trim();
    if (query.length < 2) {
      setFromSuggestions([]);
      setShowFromSuggestions(false);
      return undefined;
    }
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await api.get('/flights/suggest', { params: { q: query } });
        setFromSuggestions(data);
      } catch {
        setFromSuggestions([]);
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [from]);

  useEffect(() => {
    const query = to.trim();
    if (query.length < 2) {
      setToSuggestions([]);
      setShowToSuggestions(false);
      return undefined;
    }
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await api.get('/flights/suggest', { params: { q: query } });
        setToSuggestions(data);
      } catch {
        setToSuggestions([]);
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [to]);

  async function search(event) {
    event.preventDefault();
    setSearching(true);
    setError('');
    setSummary(null);
    try {
      const { data } = await api.get('/flights/search', {
        params: {
          from: from.trim(),
          to: to.trim(),
          departDate,
          returnDate: tripType === 'round' ? returnDate : undefined,
          adults,
          cabinClass
        }
      });
      setFlights(data.flights || []);
      setSummary(data);
    } catch (requestError) {
      setFlights([]);
      setError(requestError.response?.data?.message || 'Could not search flights. Please try again.');
    } finally {
      setSearching(false);
    }
  }

  function changeTripType(type) {
    setTripType(type);
    setReturnDate(type === 'round' ? dateOffset(8) : '');
  }

  return (
    <div className="page-wrap">
      <div className="rounded-[2rem] bg-gradient-to-br from-teal-950 via-teal-900 to-teal-700 px-6 py-8 text-white shadow-lift md:px-10 md:py-11">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-200">Find your next flight</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">Flights</h1>
        <p className="mt-2 max-w-xl text-sm text-white/75 md:text-base">Search live flight options from Booking.com, then choose the route that fits your trip.</p>
      </div>

      <section className="card mt-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
          {[
            ['round', 'Round trip'],
            ['oneway', 'One way']
          ].map(([type, label]) => (
            <button
              type="button"
              key={type}
              className={`rounded-full px-4 py-2 text-sm font-bold ${tripType === type ? 'bg-teal-700 text-white' : 'bg-teal-50 text-teal-800'}`}
              onClick={() => changeTripType(type)}
            >
              {label}
            </button>
          ))}
        </div>

        <form className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-6" onSubmit={search}>
          <label className="relative block lg:col-span-2">
            <span className="field-label">From</span>
            <input
              className="input w-full"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                setShowFromSuggestions(true);
              }}
              onFocus={() => setShowFromSuggestions(true)}
              onBlur={() => window.setTimeout(() => setShowFromSuggestions(false), 150)}
              placeholder="City or airport"
              maxLength={100}
              autoComplete="off"
              required
            />
            {showFromSuggestions && fromSuggestions.length > 0 && (
              <div className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-card">
                {fromSuggestions.map((airport) => (
                  <button
                    type="button"
                    key={airport.id}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-teal-50"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      setFrom(airport.label || airport.name);
                      setShowFromSuggestions(false);
                    }}
                  >
                    <span className="block font-bold text-teal-950">{airport.name}</span>
                    {airport.label && airport.label !== airport.name && <span className="block text-xs text-slate-500">{airport.label}</span>}
                  </button>
                ))}
              </div>
            )}
          </label>
          <label className="relative block lg:col-span-2">
            <span className="field-label">To</span>
            <input
              className="input w-full"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                setShowToSuggestions(true);
              }}
              onFocus={() => setShowToSuggestions(true)}
              onBlur={() => window.setTimeout(() => setShowToSuggestions(false), 150)}
              placeholder="City or airport"
              maxLength={100}
              autoComplete="off"
              required
            />
            {showToSuggestions && toSuggestions.length > 0 && (
              <div className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-card">
                {toSuggestions.map((airport) => (
                  <button
                    type="button"
                    key={airport.id}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-teal-50"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      setTo(airport.label || airport.name);
                      setShowToSuggestions(false);
                    }}
                  >
                    <span className="block font-bold text-teal-950">{airport.name}</span>
                    {airport.label && airport.label !== airport.name && <span className="block text-xs text-slate-500">{airport.label}</span>}
                  </button>
                ))}
              </div>
            )}
          </label>
          <label className="block">
            <span className="field-label">Departure</span>
            <input className="input w-full" type="date" value={departDate} min={dateOffset(0)} onChange={(event) => setDepartDate(event.target.value)} required />
          </label>
          {tripType === 'round' && (
            <label className="block">
              <span className="field-label">Return</span>
              <input className="input w-full" type="date" value={returnDate} min={departDate || dateOffset(1)} onChange={(event) => setReturnDate(event.target.value)} required />
            </label>
          )}
          <label className="block">
            <span className="field-label">Travellers</span>
            <input className="input w-full" type="number" min="1" max="9" value={adults} onChange={(event) => setAdults(Number(event.target.value))} required />
          </label>
          <label className="block">
            <span className="field-label">Cabin class</span>
            <select className="input w-full" value={cabinClass} onChange={(event) => setCabinClass(event.target.value)}>
              <option value="ECONOMY">Economy</option>
              <option value="PREMIUM_ECONOMY">Premium economy</option>
              <option value="BUSINESS">Business</option>
              <option value="FIRST">First class</option>
            </select>
          </label>
          <div className="sm:col-span-2 lg:col-span-6">
            <button className="btn" type="submit" disabled={searching}>{searching ? 'Searching…' : 'Search flights'}</button>
          </div>
        </form>

        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
        {searching && <p className="mt-5 text-sm text-slate-500" aria-live="polite">Searching Booking.com flights…</p>}

        {summary && (
          <div className="mt-7">
            <h2 className="text-xl font-extrabold text-teal-950">{summary.origin} → {summary.destination}</h2>
            {flights.length ? (
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {flights.map((flight, index) => (
                  <article className="rounded-2xl border border-slate-200 p-5" key={flight.id || index}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-teal-600">Flight option {index + 1}</p>
                        <p className="mt-1 text-lg font-extrabold text-teal-950">{cabinClass.replace('_', ' ').toLowerCase()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-extrabold text-teal-800">{formatPrice(flight.price, flight.currency)}</p>
                        <p className="text-xs text-slate-500">total</p>
                      </div>
                    </div>
                    <div className="mt-4 space-y-3">
                      {flight.journeys.map((journey, journeyIndex) => (
                        <div className="rounded-xl bg-slate-50 p-3" key={`${journey.from}-${journeyIndex}`}>
                          <p className="text-sm font-bold text-teal-950">{journey.from || 'Departure'} → {journey.to || 'Arrival'}</p>
                          <p className="mt-1 text-sm text-slate-600">{formatTime(journey.departureTime)} — {formatTime(journey.arrivalTime)}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {formatDuration(journey.durationMinutes)} · {journey.stops === 0 ? 'Nonstop' : `${journey.stops} stop${journey.stops === 1 ? '' : 's'}`}
                            {journey.airlines.length ? ` · ${journey.airlines.join(', ')}` : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No flights found for these dates.</p>
            )}
            <p className="mt-4 text-xs text-slate-400">Flight availability and prices can change before ticket purchase.</p>
          </div>
        )}
      </section>
    </div>
  );
}
