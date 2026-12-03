const test = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');
const { searchHotels, normalizeHotelResults } = require('../services/serpHotelsService');

test('normalizes SerpAPI Google Hotels results and handles empty results', () => {
  assert.deepEqual(normalizeHotelResults({
    properties: [{
      property_token: 'prop-45',
      name: 'Sample Hotel',
      overall_rating: 4.5,
      total_rate: { lowest: '₹4,200', extracted_lowest: 4200 },
      images: [{ thumbnail: 'https://images.example/hotel-thumb.jpg', original_image: 'https://images.example/hotel.jpg' }],
      neighborhood: 'City Center'
    }]
  }), [{
    id: 'prop-45',
    name: 'Sample Hotel',
    photo: 'https://images.example/hotel-thumb.jpg',
    rating: 4.5,
    price: 4200,
    currency: 'INR',
    location: 'City Center'
  }]);

  assert.deepEqual(normalizeHotelResults({ properties: [] }), []);
  assert.deepEqual(normalizeHotelResults({ error: "Google Hotels hasn't returned any results for this query." }), []);
});

test('search sends Google Hotels search parameters to SerpAPI', async (t) => {
  const originalGet = axios.get;
  const originalKey = process.env.SERPAPI_API_KEY;
  const calls = [];

  process.env.SERPAPI_API_KEY = 'test-serp-key';
  axios.get = async (url, options) => {
    calls.push({ url, options });
    return { data: { properties: [] } };
  };

  t.after(() => {
    axios.get = originalGet;
    if (originalKey === undefined) delete process.env.SERPAPI_API_KEY;
    else process.env.SERPAPI_API_KEY = originalKey;
  });

  const result = await searchHotels({
    city: 'London',
    checkin: '2026-12-03',
    checkout: '2026-12-04',
    adults: 2,
    rooms: 1
  });

  assert.deepEqual(result, []);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://serpapi.com/search');
  assert.equal(calls[0].options.params.engine, 'google_hotels');
  assert.equal(calls[0].options.params.api_key, 'test-serp-key');
  assert.equal(calls[0].options.params.q, 'London');
  assert.equal(calls[0].options.params.check_in_date, '2026-12-03');
  assert.equal(calls[0].options.params.check_out_date, '2026-12-04');
  assert.equal(calls[0].options.params.adults, 2);
  assert.equal(calls[0].options.params.currency, 'INR');
});

test('preserves the SerpAPI 429 status for the route sample-data fallback', async (t) => {
  const originalGet = axios.get;
  const originalKey = process.env.SERPAPI_API_KEY;

  process.env.SERPAPI_API_KEY = 'test-serp-key';
  axios.get = async () => {
    const error = new Error('Rate limited');
    error.isAxiosError = true;
    error.response = { status: 429 };
    throw error;
  };

  t.after(() => {
    axios.get = originalGet;
    if (originalKey === undefined) delete process.env.SERPAPI_API_KEY;
    else process.env.SERPAPI_API_KEY = originalKey;
  });

  await assert.rejects(
    searchHotels({ city: 'Jaipur', checkin: '2026-12-03', checkout: '2026-12-04', adults: 1, rooms: 1 }),
    (error) => error.upstreamStatus === 429 && error.statusCode === 503
  );
});
