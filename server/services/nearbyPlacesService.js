const { getCuratedDestinationPlaces } = require('../data/destinationPlaces');

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();
let nominatimQueue = Promise.resolve();
let lastNominatimRequest = 0;

function getCoordinates(destination) {
  const coordinates = destination?.coordinates || destination || {};
  const lat = Number(coordinates.lat);
  const lng = Number(coordinates.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
    ? { lat, lng }
    : null;
}

function rankPlace(tags = {}) {
  return (tags.wikidata ? 8 : 0) +
    (tags.wikipedia ? 5 : 0) +
    (tags.tourism === 'attraction' ? 4 : 0) +
    (tags.tourism === 'museum' || tags.tourism === 'gallery' ? 3 : 0) +
    (tags.historic ? 2 : 0);
}

function normalizeNearbyPlaces(elements = []) {
  const sights = [];
  const indoor = [];
  const food = [];
  const seen = new Set();

  for (const element of elements) {
    const tags = element.tags || {};
    const name = typeof (tags.name || element.name) === 'string' ? (tags.name || element.name).trim() : '';
    if (!name) continue;

    const key = name.toLowerCase();
    const lat = Number(element.lat ?? element.center?.lat);
    const lng = Number(element.lon ?? element.lng ?? element.center?.lon);
    const coordinates = Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : undefined;
    const amenity = tags.amenity || (element.class === 'amenity' ? element.type : '');
    const tourism = tags.tourism || (element.class === 'tourism' ? element.type : '');
    const historic = tags.historic || (element.class === 'historic' ? element.type : '');
    const area = element.address?.suburb || element.address?.neighbourhood || element.address?.city || '';
    const item = {
      name,
      detail: tags.description || tags['description:en'] || (area ? `Located in ${area}.` : ''),
      coordinates,
      source: 'openstreetmap',
      rank: rankPlace({ ...tags, amenity, tourism, historic }) + (Number(element.importance) || 0) * 10
    };

    if (['restaurant', 'cafe', 'fast_food', 'food_court', 'ice_cream'].includes(amenity)) {
      if (!seen.has(`food:${key}`)) food.push(item);
      seen.add(`food:${key}`);
    } else if (['museum', 'gallery'].includes(tourism) || amenity === 'museum') {
      if (!seen.has(`indoor:${key}`)) indoor.push(item);
      if (!seen.has(`sight:${key}`)) sights.push(item);
      seen.add(`indoor:${key}`);
      seen.add(`sight:${key}`);
    } else if (tourism === 'attraction' || tourism === 'viewpoint' || historic || tourism === 'theme_park') {
      if (!seen.has(`sight:${key}`)) sights.push(item);
      seen.add(`sight:${key}`);
    }
  }

  const sortByRelevance = (a, b) => b.rank - a.rank || a.name.localeCompare(b.name);
  return {
    sights: sights.sort(sortByRelevance).slice(0, 16),
    indoor: indoor.sort(sortByRelevance).slice(0, 10),
    food: food.sort(sortByRelevance).slice(0, 16)
  };
}

function enqueueNominatimRequest(url) {
  const request = nominatimQueue.then(async () => {
    const wait = Math.max(0, 1000 - (Date.now() - lastNominatimRequest));
    if (wait) await new Promise(resolve => setTimeout(resolve, wait));
    lastNominatimRequest = Date.now();
    const response = await fetch(url, {
      headers: { 'User-Agent': 'AI-TravelMate/1.0 (MERN demo app; contact: demo@travelmate.ai)', Accept: 'application/json' },
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error(`Nominatim returned HTTP ${response.status}`);
    return response.json();
  });
  nominatimQueue = request.catch(() => undefined);
  return request;
}

async function searchNearbyCategory(category, coordinates) {
  const { lat, lng } = coordinates;
  const viewbox = [Math.max(-180, lng - 0.12), Math.min(90, lat + 0.12), Math.min(180, lng + 0.12), Math.max(-90, lat - 0.12)].join(',');
  const query = new URLSearchParams({
    format: 'json',
    addressdetails: '1',
    limit: '20',
    q: category,
    viewbox,
    bounded: '1'
  });
  return enqueueNominatimRequest(`${NOMINATIM_URL}?${query.toString()}`);
}

async function fetchNearbyPlaces(destination) {
  const coordinates = getCoordinates(destination);
  if (!coordinates) return { sights: [], indoor: [], food: [] };
  const cacheKey = `${coordinates.lat.toFixed(2)},${coordinates.lng.toFixed(2)}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.places;

  try {
    const [attractions, museums, restaurants] = await Promise.all([
      searchNearbyCategory('attraction', coordinates),
      searchNearbyCategory('museum', coordinates),
      searchNearbyCategory('restaurant', coordinates)
    ]);
    const places = normalizeNearbyPlaces([...(attractions || []), ...(museums || []), ...(restaurants || [])]);
    cache.set(cacheKey, { at: Date.now(), places });
    return places;
  } catch (error) {
    console.warn('[itinerary] Nearby place lookup failed:', error.message);
    const places = { sights: [], indoor: [], food: [] };
    cache.set(cacheKey, { at: Date.now(), places });
    return places;
  }
}

async function getDestinationPlaces(destination) {
  const curated = getCuratedDestinationPlaces(destination);
  if (curated) return curated;

  const nearby = await fetchNearbyPlaces(destination);
  const fallbackPlaces = {
    sights: (destination?.highlights || []).filter(name => !/^explore .* highlights$/i.test(name)).map(name => ({ name, detail: '' })),
    indoor: (destination?.indoorActivities || []).filter(name => !/museum|cafe hopping|cooking class|spa and wellness/i.test(name)).map(name => ({ name, detail: '' })),
    food: (destination?.cuisine || []).filter(name => !/local special|street food|seafood \/ regional curry/i.test(name)).map(name => ({ name, detail: '' }))
  };

  return {
    sights: nearby.sights.length ? nearby.sights : fallbackPlaces.sights,
    indoor: nearby.indoor.length ? nearby.indoor : fallbackPlaces.indoor,
    food: nearby.food.length ? nearby.food : fallbackPlaces.food
  };
}

module.exports = { getDestinationPlaces, normalizeNearbyPlaces };
