const axios = require('axios');

const SERPAPI_URL = 'https://serpapi.com/search';
const CABIN_CLASS_MAP = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 2,
  BUSINESS: 3,
  FIRST: 4
};

function getApiKey() {
  return process.env.SERPAPI_API_KEY || process.env.SERPAPI_KEY;
}

function providerError(error) {
  if (!axios.isAxiosError(error)) throw error;

  const status = error.response && error.response.status;
  const upstreamError = error.response && error.response.data && error.response.data.error;
  const isQuotaError = status === 429 || /run out of searches|rate limit|too many requests/i.test(String(upstreamError || ''));

  const message = status === 401 || status === 403
    ? 'SerpAPI rejected the configured key. Check SERPAPI_API_KEY in server/.env.'
    : isQuotaError
      ? 'SerpAPI request limit reached. Check your plan and try again later.'
      : error.code === 'ECONNABORTED'
        ? 'Google Flights search timed out. Please try again.'
        : upstreamError
          ? String(upstreamError)
          : status
            ? `Google Flights search failed with HTTP ${status}. Please try again later.`
            : 'Could not connect to Google Flights search. Check the server connection.';

  const failure = new Error(message);
  failure.statusCode = isQuotaError ? 503 : 502;
  failure.upstreamStatus = isQuotaError ? 429 : status;
  throw failure;
}

function assertSerpPayload(data) {
  if (!data || typeof data !== 'object') {
    const error = new Error('SerpAPI returned an unexpected flight search response.');
    error.statusCode = 502;
    throw error;
  }

  if (data.error) {
    if (/hasn't returned any results|no results/i.test(String(data.error))) {
      return { noResults: true };
    }
    const isQuotaError = /run out of searches|rate limit|exceeded/i.test(String(data.error));
    const error = new Error(String(data.error));
    error.statusCode = isQuotaError ? 503 : 502;
    if (isQuotaError) error.upstreamStatus = 429;
    throw error;
  }

  return { noResults: false };
}

async function serpFlightGet(params) {
  const apiKey = getApiKey();
  if (!apiKey) {
    const error = new Error('Flight search is not configured. Set SERPAPI_API_KEY in server/.env.');
    error.statusCode = 503;
    throw error;
  }

  try {
    return await axios.get(SERPAPI_URL, {
      params: {
        ...params,
        api_key: apiKey
      },
      timeout: 15000
    });
  } catch (error) {
    providerError(error);
  }
}

function normalizeDestinations(payload) {
  const { noResults } = assertSerpPayload(payload);
  if (noResults) return [];

  const suggestions = payload.suggestions;
  if (!Array.isArray(suggestions)) {
    const error = new Error('SerpAPI returned an unexpected flight destination response.');
    error.statusCode = 502;
    throw error;
  }

  const results = [];
  for (const item of suggestions) {
    if (!item) continue;

    if (Array.isArray(item.airports) && item.airports.length > 0) {
      for (const airport of item.airports) {
        if (!airport || !airport.id) continue;
        const code = String(airport.id).toUpperCase();
        const name = airport.name || code;
        const cityContext = item.name || airport.city || '';
        results.push({
          id: code,
          name,
          type: 'AIRPORT',
          label: cityContext ? `${name} (${code}) — ${cityContext}` : `${name} (${code})`
        });
      }
      continue;
    }

    if (item.id) {
      const id = String(item.id);
      const name = item.name || id;
      const type = String(item.type || 'CITY').toUpperCase();
      results.push({
        id,
        name,
        type,
        label: /^[A-Z]{3}$/.test(id) ? `${name} (${id})` : name
      });
    }
  }

  return results;
}

function airportLabel(airport) {
  if (!airport) return '';
  if (typeof airport === 'string') return airport;
  if (airport.name && airport.id) return `${airport.name} (${airport.id})`;
  return airport.name || airport.id || '';
}

function normalizeFlightGroup(offer, index, currency) {
  const legs = Array.isArray(offer.flights) ? offer.flights : [];
  const journeys = [];

  if (legs.length > 0) {
    const first = legs[0] || {};
    const last = legs[legs.length - 1] || {};
    const legsDuration = legs.reduce((sum, leg) => sum + (Number(leg.duration) || 0), 0);
    const airlines = legs.map((leg) => leg && leg.airline).filter(Boolean);

    journeys.push({
      from: airportLabel(first.departure_airport),
      to: airportLabel(last.arrival_airport),
      departureTime: (first.departure_airport && first.departure_airport.time) || '',
      arrivalTime: (last.arrival_airport && last.arrival_airport.time) || '',
      durationMinutes: Number(offer.total_duration || legsDuration) || null,
      stops: Array.isArray(offer.layovers) ? offer.layovers.length : Math.max(0, legs.length - 1),
      airlines: Array.from(new Set(airlines))
    });
  }

  const numericPrice = offer.price != null ? Number(offer.price) : NaN;

  return {
    id: String(offer.departure_token || offer.booking_token || `${index}-${Number.isFinite(numericPrice) ? numericPrice : 'flight'}`),
    price: Number.isFinite(numericPrice) ? numericPrice : null,
    currency: currency || 'INR',
    journeys
  };
}

function normalizeFlightResults(payload, currency = 'INR') {
  const { noResults } = assertSerpPayload(payload);
  if (noResults) return [];

  const best = Array.isArray(payload.best_flights) ? payload.best_flights : null;
  const other = Array.isArray(payload.other_flights) ? payload.other_flights : null;

  if (!best && !other) {
    if (payload.search_metadata) return [];
    const error = new Error('SerpAPI returned an unexpected flight search response.');
    error.statusCode = 502;
    throw error;
  }

  const offers = [...(best || []), ...(other || [])];
  return offers.map((offer, index) => normalizeFlightGroup(offer, index, currency));
}

function parseDirectLocation(input) {
  const trimmed = String(input || '').trim();
  if (/^[A-Za-z]{3}$/.test(trimmed)) {
    const code = trimmed.toUpperCase();
    return { id: code, label: code };
  }
  if (/^\/m\/[a-z0-9_]+$/i.test(trimmed)) {
    return { id: trimmed, label: trimmed };
  }
  const embeddedCode = trimmed.match(/\(([A-Z]{3})\)(?:\s*—|$)/);
  if (embeddedCode) {
    return { id: embeddedCode[1], label: trimmed };
  }
  return null;
}

async function resolveFlightLocation(query) {
  const direct = parseDirectLocation(query);
  if (direct) return direct;

  const response = await serpFlightGet({
    engine: 'google_flights_autocomplete',
    q: String(query).trim(),
    hl: 'en'
  });

  const payload = response.data;
  const { noResults } = assertSerpPayload(payload);
  if (noResults) return null;

  const suggestions = Array.isArray(payload.suggestions) ? payload.suggestions : [];
  for (const item of suggestions) {
    if (!item) continue;
    if (item.id && /^\/m\/[a-z0-9_]+$/i.test(String(item.id))) {
      return { id: String(item.id), label: item.name || String(query).trim() };
    }
    if (Array.isArray(item.airports) && item.airports.length > 0 && item.airports[0].id) {
      const airport = item.airports[0];
      return {
        id: String(airport.id).toUpperCase(),
        label: item.name ? `${airport.name || airport.id} (${String(airport.id).toUpperCase()}) — ${item.name}` : `${airport.name || airport.id} (${String(airport.id).toUpperCase()})`
      };
    }
    if (item.id) {
      return { id: String(item.id), label: item.name || String(item.id) };
    }
  }

  return null;
}

async function suggestFlightLocations(query) {
  if (!query || String(query).trim().length < 2) return [];
  try {
    const response = await serpFlightGet({
      engine: 'google_flights_autocomplete',
      q: String(query).trim(),
      hl: 'en'
    });
    return normalizeDestinations(response.data).slice(0, 8);
  } catch (error) {
    if (error.upstreamStatus === 429) return [];
    throw error;
  }
}

async function searchFlights({ from, to, departDate, returnDate, adults, cabinClass }) {
  const [origin, destination] = await Promise.all([
    resolveFlightLocation(from),
    resolveFlightLocation(to)
  ]);

  if (!origin) {
    const error = new Error(`No flight departure location found for "${from}".`);
    error.statusCode = 404;
    throw error;
  }
  if (!destination) {
    const error = new Error(`No flight arrival location found for "${to}".`);
    error.statusCode = 404;
    throw error;
  }

  const currency = 'INR';
  const params = {
    engine: 'google_flights',
    departure_id: origin.id,
    arrival_id: destination.id,
    outbound_date: departDate,
    type: returnDate ? 1 : 2,
    adults,
    travel_class: CABIN_CLASS_MAP[cabinClass] || 1,
    currency,
    hl: 'en',
    gl: 'in'
  };
  if (returnDate) params.return_date = returnDate;

  const response = await serpFlightGet(params);
  return {
    origin: origin.label || origin.name,
    destination: destination.label || destination.name,
    flights: normalizeFlightResults(response.data, currency)
  };
}

module.exports = {
  searchFlights,
  suggestFlightLocations,
  normalizeDestinations,
  normalizeFlightResults,
  resolveFlightLocation
};
