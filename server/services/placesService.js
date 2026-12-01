/**
 * Worldwide Places Service — search ANY place on Earth, not just seeded destinations.
 *
 * Providers (both free, no API key required):
 *  1. OpenStreetMap Nominatim (primary)
 *     https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=10&q=<query>
 *  2. Open-Meteo Geocoding (fallback / augmentation)
 *     https://geocoding-api.open-meteo.com/v1/search?name=<query>&count=10&language=en&format=json
 *
 * Nominatim usage policy (https://operations.osmfoundation.org/policies/nominatim/):
 *  - Send a valid, identifying User-Agent (below) — anonymous/default agents are blocked.
 *  - No heavy / bulk querying: max ~1 req/sec per client. This service therefore
 *    CACHES results in-memory (10 min TTL) and is meant for user-driven search only,
 *    never for scraping or autocomplete-per-keystroke hammering (client debounces).
 *  - Results are © OpenStreetMap contributors (ODbL) — keep attribution in the UI.
 *
 * Normalized shape (Destination-like, works anywhere a Destination is used):
 *  { name, country, city, region, state, lat, lng, coordinates:{lat,lng},
 *    displayName, type, population, placeId, source:'worldwide' }
 */

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const OPEN_METEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const USER_AGENT = 'AI-TravelMate/1.0 (MERN demo app; contact: demo@travelmate.ai)';

// --- tiny in-memory cache: query -> { at, results } (respects Nominatim policy) ---
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();
function cacheGet(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) { cache.delete(key); return null; }
  return hit.results;
}
function cacheSet(key, results) { cache.set(key, { at: Date.now(), results }); return results; }

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Places provider HTTP ${res.status} for ${url.split('?')[0]}`);
  return res.json();
}

// ---------- Normalizers (exported for unit tests) ----------
function normalizeNominatim(item) {
  if (!item || item.lat == null || item.lon == null) return null;
  const addr = item.address || {};
  const city = addr.city || addr.town || addr.village || addr.county || '';
  const displayName = item.display_name || '';
  const name = item.name || displayName.split(',')[0] || city || 'Unknown place';
  const lat = parseFloat(item.lat); const lng = parseFloat(item.lon);
  return {
    name, country: addr.country || '', city, region: addr.state || addr.region || '', state: addr.state || '',
    lat, lng, coordinates: { lat, lng }, displayName,
    type: item.type || item.class || 'place', population: null,
    placeId: item.place_id != null ? `nominatim:${item.place_id}` : `nominatim:${lat},${lng}`,
    provider: 'nominatim', source: 'worldwide'
  };
}

function normalizeOpenMeteo(item) {
  if (!item || item.latitude == null || item.longitude == null) return null;
  const lat = item.latitude; const lng = item.longitude;
  const displayName = [item.name, item.admin1, item.country].filter(Boolean).join(', ');
  return {
    name: item.name || 'Unknown place', country: item.country || '', city: item.name || '',
    region: item.admin1 || '', state: item.admin1 || '',
    lat, lng, coordinates: { lat, lng }, displayName,
    type: item.feature_code || 'place', population: item.population || null,
    placeId: item.id != null ? `open-meteo:${item.id}` : `open-meteo:${lat},${lng}`,
    provider: 'open-meteo', source: 'worldwide'
  };
}

function dedupe(places) {
  const seen = new Set(); const out = [];
  for (const p of places) {
    if (!p) continue;
    const key = `${p.name.toLowerCase()}|${(p.country || '').toLowerCase()}|${p.lat.toFixed(2)},${p.lng.toFixed(2)}`;
    if (seen.has(key)) continue;
    seen.add(key); out.push(p);
  }
  return out;
}

// ---------- Provider searches ----------
async function searchNominatim(query, limit = 10) {
  const url = `${NOMINATIM_URL}?format=json&addressdetails=1&accept-language=en&limit=${encodeURIComponent(limit)}&q=${encodeURIComponent(query)}`;
  const data = await fetchJson(url);
  return (Array.isArray(data) ? data : []).map(normalizeNominatim).filter(Boolean);
}

async function searchOpenMeteo(query, limit = 10) {
  const url = `${OPEN_METEO_URL}?name=${encodeURIComponent(query)}&count=${encodeURIComponent(limit)}&language=en&format=json`;
  const data = await fetchJson(url);
  return ((data && data.results) || []).map(normalizeOpenMeteo).filter(Boolean);
}

/**
 * Search the whole world. Nominatim first; if it returns < 3 results (or fails),
 * Open-Meteo results are merged in as a fallback. Never throws — returns [] on total failure.
 */
async function searchWorldwide(query, limit = 10) {
  const q = String(query || '').trim();
  if (q.length < 2) return [];
  const key = `${q.toLowerCase()}|${limit}`;
  const cached = cacheGet(key);
  if (cached) return cached;
  let results = [];
  try { results = await searchNominatim(q, limit); } catch (e) { console.warn('[places] Nominatim failed:', e.message); }
  if (results.length < 3) {
    try { results = dedupe([...results, ...(await searchOpenMeteo(q, limit))]); }
    catch (e) { console.warn('[places] Open-Meteo failed:', e.message); }
  }
  return cacheSet(key, results.slice(0, limit));
}

// ---------- Find-or-create a Destination doc for any worldwide place ----------
/**
 * Accepts: a normalized place object, a raw place object {name,country,lat,lng,...},
 * or a query string ("Kyoto"). Returns a Mongoose Destination document.
 * Requires the Destination model to be passed in (avoids circular imports).
 */
/**
 * Ensure a Destination doc has a cover photo. Fetches one via
 * placeCoverService for places that have none (worldwide-resolved places
 * are created with images:[]), stores coverUrl/coverSourceUrl on the doc,
 * and pushes the cover as images[0] when the gallery is empty.
 * Best-effort: a cover failure never fails destination resolution.
 */
async function ensureCover(dest) {
  try {
    if (!dest || dest.coverUrl || (dest.images && dest.images.length)) {
      // Even with a curated gallery, mirror images[0] into coverUrl for a
      // single, uniform field the trips API / clients can rely on.
      if (dest && !dest.coverUrl && dest.images && dest.images.length) {
        dest.coverUrl = dest.images[0]; await dest.save();
      }
      return dest;
    }
    const { getPlaceCover } = require('./placeCoverService');
    const cover = await getPlaceCover(dest.displayName ? `${dest.name}, ${dest.country || ''}` : dest.name) || await getPlaceCover(dest.name);
    if (cover && cover.coverUrl) {
      dest.coverUrl = cover.coverUrl;
      dest.coverSourceUrl = cover.coverSourceUrl;
      if (!dest.images || !dest.images.length) dest.images = [cover.coverUrl];
      await dest.save();
    }
  } catch (e) { console.warn('[places] cover fetch failed:', e.message); }
  return dest;
}

async function resolveToDestination(Destination, input) {
  let place = null;
  if (typeof input === 'string') {
    const query = input.trim();
    if (!query) throw new Error('A place query is required');
    // Exact local match first (seeded destinations keep working unchanged)
    const local = await Destination.findOne({ name: new RegExp(`^${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    if (local) return ensureCover(local);
    const results = await searchWorldwide(query, 5);
    if (!results.length) throw new Error(`Could not find any place in the world matching "${query}"`);
    place = results[0];
  } else if (input && typeof input === 'object') {
    place = normalizeLoosePlace(input);
    if (!place) throw new Error('A place with at least a name and coordinates (or a query) is required');
  } else {
    throw new Error('Provide { query } or { place }');
  }

  // Find: by external placeId, else by name+country (case-insensitive)
  if (place.placeId) {
    const byId = await Destination.findOne({ placeId: place.placeId });
    if (byId) return ensureCover(byId);
  }
  const existing = await Destination.findOne({
    name: new RegExp(`^${String(place.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    country: new RegExp(`^${String(place.country || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
  });
  if (existing) return ensureCover(existing);

  // Create: fill Destination-required fields with sensible worldwide defaults.
  const created = await Destination.create({
    name: place.name,
    country: place.country || 'Unknown',
    state: place.region || place.state || undefined,
    city: place.city || undefined,
    region: place.region || undefined,
    displayName: place.displayName || [place.name, place.country].filter(Boolean).join(', '),
    description: `${place.name}${place.country ? `, ${place.country}` : ''} — discovered via worldwide search (OpenStreetMap). ` +
      `A real place you can plan a trip to: generate an AI itinerary, check weather by its coordinates, add hotels and reviews, and split group expenses for it, just like a featured destination.`,
    tags: ['worldwide', place.type || 'place'].filter(Boolean),
    coordinates: { lat: place.lat, lng: place.lng },
    avgDailyCost: 4000, // neutral global estimate (INR/day); user budget drives real planning
    budgetRange: { min: 1500, max: 12000 },
    bestMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    rating: 0, ratingCount: 0, popularity: 40,
    images: [],
    highlights: [`Explore ${place.name}`, `Old town / city centre of ${place.name}`, `Local food in ${place.name}`],
    indoorActivities: ['Local museum', 'Cafe hopping', 'Cooking class', 'Shopping arcade'],
    outdoorActivities: [`Walking tour of ${place.name}`, 'Viewpoint / sunset spot', 'Local market walk', 'Day trip from ' + place.name],
    cuisine: ['Local specialties', 'Street food'],
    source: 'worldwide',
    placeId: place.placeId || undefined
  });
  // New worldwide destinations are created with no photos — fetch a real
  // cover for the place (Wikimedia) and store it (also as images[0]).
  return ensureCover(created);
}

function normalizeLoosePlace(input) {
  const lat = input.lat != null ? Number(input.lat) : (input.coordinates ? Number(input.coordinates.lat) : null);
  const lng = input.lng != null ? Number(input.lng) : (input.lon != null ? Number(input.lon) : (input.coordinates ? Number(input.coordinates.lng) : null));
  if (!input.name || lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return {
    name: input.name, country: input.country || '', city: input.city || '', region: input.region || input.state || '', state: input.state || input.region || '',
    lat, lng, displayName: input.displayName || '', type: input.type || 'place',
    placeId: input.placeId || undefined, source: 'worldwide'
  };
}

module.exports = { searchWorldwide, searchNominatim, searchOpenMeteo, normalizeNominatim, normalizeOpenMeteo, dedupe, resolveToDestination, normalizeLoosePlace, ensureCover };
