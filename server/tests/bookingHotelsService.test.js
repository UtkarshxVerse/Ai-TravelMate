const test = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');
const { searchHotels, normalizeDestinations, normalizeHotelResults } = require('../services/bookingHotelsService');

test('normalizes Booking.com destination matches', () => {
  assert.deepEqual(normalizeDestinations({
    data: [{ dest_id: '-123', search_type: 'CITY', name: 'London' }]
  }), [{ id: '-123', name: 'London', searchType: 'CITY' }]);
});

test('normalizes Booking.com hotel cards and handles no prices', () => {
  assert.deepEqual(normalizeHotelResults({
    data: {
      hotels: [{
        property: {
          id: 45,
          name: 'Sample Hotel',
          reviewScore: 8.7,
          priceBreakdown: { grossPrice: { value: 250, currency: 'INR' } },
          photoUrls: ['https://images.example/hotel.jpg']
        }
      }]
    }
  }), [{
    id: '45',
    name: 'Sample Hotel',
    photo: 'https://images.example/hotel.jpg',
    rating: 8.7,
    price: 250,
    currency: 'INR'
  }]);

  assert.deepEqual(normalizeHotelResults({ data: { hotels: [] } }), []);
});

test('search resolves a destination and sends RapidAPI hotel search parameters', async (t) => {
  const originalGet = axios.get;
  const originalRapidKey = process.env.RAPIDAPI_KEY;
  const originalRapidHost = process.env.RAPIDAPI_HOST;
  const originalKey = process.env['X-RapidAPI-Key'];
  const originalHost = process.env['X-RapidAPI-Host'];
  const calls = [];
  process.env.RAPIDAPI_KEY = 'test-key';
  process.env.RAPIDAPI_HOST = 'booking-com15.p.rapidapi.com';
  axios.get = async (url, options) => {
    calls.push({ url, options });
    if (url.endsWith('/searchDestination')) {
      return { data: { data: [{ dest_id: '-123', search_type: 'CITY', name: 'London' }] } };
    }
    return { data: { data: { hotels: [] } } };
  };
  t.after(() => {
    axios.get = originalGet;
    if (originalRapidKey === undefined) delete process.env.RAPIDAPI_KEY;
    else process.env.RAPIDAPI_KEY = originalRapidKey;
    if (originalRapidHost === undefined) delete process.env.RAPIDAPI_HOST;
    else process.env.RAPIDAPI_HOST = originalRapidHost;
    if (originalKey === undefined) delete process.env['X-RapidAPI-Key'];
    else process.env['X-RapidAPI-Key'] = originalKey;
    if (originalHost === undefined) delete process.env['X-RapidAPI-Host'];
    else process.env['X-RapidAPI-Host'] = originalHost;
  });

  const result = await searchHotels({
    city: 'London', checkin: '2026-12-03', checkout: '2026-12-04', adults: 2, rooms: 1
  });

  assert.deepEqual(result, []);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].options.params.query, 'London');
  assert.equal(calls[0].options.headers['X-RapidAPI-Key'], 'test-key');
  assert.equal(calls[1].options.params.dest_id, '-123');
  assert.equal(calls[1].options.params.arrival_date, '2026-12-03');
  assert.equal(calls[1].options.params.departure_date, '2026-12-04');
  assert.equal(calls[1].options.params.currency_code, 'INR');
  assert.equal(calls[1].options.params.temperature_unit, 'c');
});

test('preserves the RapidAPI 429 status for the route sample-data fallback', async (t) => {
  const originalGet = axios.get;
  const originalRapidKey = process.env.RAPIDAPI_KEY;
  const originalRapidHost = process.env.RAPIDAPI_HOST;
  const originalKey = process.env['X-RapidAPI-Key'];
  const originalHost = process.env['X-RapidAPI-Host'];
  process.env.RAPIDAPI_KEY = 'test-key';
  process.env.RAPIDAPI_HOST = 'booking-com15.p.rapidapi.com';
  axios.get = async () => {
    const error = new Error('Rate limited');
    error.isAxiosError = true;
    error.response = { status: 429 };
    throw error;
  };
  t.after(() => {
    axios.get = originalGet;
    if (originalRapidKey === undefined) delete process.env.RAPIDAPI_KEY;
    else process.env.RAPIDAPI_KEY = originalRapidKey;
    if (originalRapidHost === undefined) delete process.env.RAPIDAPI_HOST;
    else process.env.RAPIDAPI_HOST = originalRapidHost;
    if (originalKey === undefined) delete process.env['X-RapidAPI-Key'];
    else process.env['X-RapidAPI-Key'] = originalKey;
    if (originalHost === undefined) delete process.env['X-RapidAPI-Host'];
    else process.env['X-RapidAPI-Host'] = originalHost;
  });

  await assert.rejects(
    searchHotels({ city: 'Jaipur', checkin: '2026-12-03', checkout: '2026-12-04', adults: 1, rooms: 1 }),
    (error) => error.upstreamStatus === 429 && error.statusCode === 503
  );
});
