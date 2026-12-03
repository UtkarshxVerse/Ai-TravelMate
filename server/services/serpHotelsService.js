const axios = require('axios');

const SERPAPI_URL = 'https://serpapi.com/search';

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
        ? 'Google Hotels search timed out. Please try again.'
        : upstreamError
          ? String(upstreamError)
          : status
            ? `Google Hotels search failed with HTTP ${status}. Please try again later.`
            : 'Could not connect to Google Hotels search. Check the server connection.';

  const failure = new Error(message);
  failure.statusCode = isQuotaError ? 503 : 502;
  failure.upstreamStatus = isQuotaError ? 429 : status;
  throw failure;
}

async function serpHotelGet(params) {
  const apiKey = getApiKey();
  if (!apiKey) {
    const error = new Error('Hotel search is not configured. Set SERPAPI_API_KEY in server/.env.');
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

function extractPrice(property) {
  const candidates = [
    property.total_rate && property.total_rate.extracted_lowest,
    property.rate_per_night && property.rate_per_night.extracted_lowest,
    property.extracted_price,
    property.price
  ];

  for (const raw of candidates) {
    if (raw === undefined || raw === null || raw === '') continue;
    const numeric = typeof raw === 'number'
      ? raw
      : Number(String(raw).replace(/[^0-9.]/g, ''));
    if (Number.isFinite(numeric) && numeric > 0) {
      return Math.round(numeric);
    }
  }
  return null;
}

function extractPhoto(property) {
  if (Array.isArray(property.images) && property.images.length > 0) {
    const first = property.images[0];
    if (typeof first === 'string') return first;
    if (first) return first.thumbnail || first.original_image || '';
  }
  return property.thumbnail || '';
}

function normalizeHotelResults(payload, currency = 'INR') {
  if (!payload || typeof payload !== 'object') {
    const error = new Error('SerpAPI returned an unexpected hotel search response.');
    error.statusCode = 502;
    throw error;
  }

  if (payload.error) {
    if (/hasn't returned any results|no results/i.test(String(payload.error))) {
      return [];
    }
    const isQuotaError = /run out of searches|rate limit|exceeded/i.test(String(payload.error));
    const error = new Error(String(payload.error));
    error.statusCode = isQuotaError ? 503 : 502;
    if (isQuotaError) error.upstreamStatus = 429;
    throw error;
  }

  const properties = Array.isArray(payload.properties)
    ? payload.properties
    : Array.isArray(payload.ads)
      ? payload.ads
      : null;

  if (!properties) {
    if (payload.search_metadata) return [];
    const error = new Error('SerpAPI returned an unexpected hotel search response.');
    error.statusCode = 502;
    throw error;
  }

  return properties.map((property, index) => ({
    id: String(property.property_token || property.id || `${index}-${property.name || 'hotel'}`),
    name: property.name || 'Hotel',
    photo: extractPhoto(property),
    rating: property.overall_rating ?? property.rating ?? 'N/A',
    price: extractPrice(property),
    currency,
    ...(property.neighborhood || property.location
      ? { location: property.neighborhood || property.location }
      : {})
  }));
}

async function searchHotels({ city, checkin, checkout, adults }) {
  const currency = 'INR';
  const response = await serpHotelGet({
    engine: 'google_hotels',
    q: city,
    check_in_date: checkin,
    check_out_date: checkout,
    adults,
    currency,
    gl: 'in',
    hl: 'en'
  });

  return normalizeHotelResults(response.data, currency);
}

module.exports = { searchHotels, normalizeHotelResults };
