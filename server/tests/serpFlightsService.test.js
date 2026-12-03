const test = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');
const {
  searchFlights,
  suggestFlightLocations,
  normalizeDestinations,
  normalizeFlightResults
} = require('../services/serpFlightsService');

test('normalizes SerpAPI flight autocomplete suggestions', () => {
  assert.deepEqual(normalizeDestinations({
    suggestions: [{
      name: 'Delhi, India',
      type: 'city',
      id: '/m/09f07',
      airports: [{ id: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi' }]
    }]
  }), [{
    id: 'DEL',
    name: 'Indira Gandhi International Airport',
    type: 'AIRPORT',
    label: 'Indira Gandhi International Airport (DEL) — Delhi, India'
  }]);
});

test('suggests airport destinations for a typed location via SerpAPI', async (t) => {
  const originalGet = axios.get;
  const originalKey = process.env.SERPAPI_API_KEY;

  process.env.SERPAPI_API_KEY = 'test-serp-key';
  axios.get = async (url, options) => {
    assert.equal(url, 'https://serpapi.com/search');
    assert.equal(options.params.engine, 'google_flights_autocomplete');
    assert.equal(options.params.q, 'Delhi');
    assert.equal(options.params.api_key, 'test-serp-key');
    return {
      data: {
        suggestions: [{
          name: 'Delhi, India',
          type: 'city',
          id: '/m/09f07',
          airports: [{ id: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi' }]
        }]
      }
    };
  };

  t.after(() => {
    axios.get = originalGet;
    if (originalKey === undefined) delete process.env.SERPAPI_API_KEY;
    else process.env.SERPAPI_API_KEY = originalKey;
  });

  assert.deepEqual(await suggestFlightLocations('Delhi'), [{
    id: 'DEL',
    name: 'Indira Gandhi International Airport',
    type: 'AIRPORT',
    label: 'Indira Gandhi International Airport (DEL) — Delhi, India'
  }]);
});

test('normalizes SerpAPI Google Flights results', () => {
  const result = normalizeFlightResults({
    best_flights: [{
      flights: [{
        departure_airport: { name: 'Indira Gandhi International Airport', id: 'DEL', time: '2026-12-10 09:00' },
        arrival_airport: { name: 'Heathrow Airport', id: 'LHR', time: '2026-12-10 14:30' },
        duration: 570,
        airline: 'Air India'
      }],
      layovers: [],
      total_duration: 570,
      price: 45000,
      departure_token: 'dep-tok-1'
    }],
    other_flights: [{
      flights: [
        {
          departure_airport: { name: 'Delhi', id: 'DEL', time: '2026-12-10 10:00' },
          arrival_airport: { name: 'Dubai', id: 'DXB', time: '2026-12-10 12:30' },
          duration: 240,
          airline: 'Emirates'
        },
        {
          departure_airport: { name: 'Dubai', id: 'DXB', time: '2026-12-10 14:30' },
          arrival_airport: { name: 'London', id: 'LHR', time: '2026-12-10 18:30' },
          duration: 420,
          airline: 'Emirates'
        }
      ],
      layovers: [{ id: 'DXB', name: 'Dubai International Airport', duration: 120 }],
      total_duration: 780,
      price: 52000,
      departure_token: 'dep-tok-2'
    }]
  });

  assert.equal(result.length, 2);
  assert.equal(result[0].id, 'dep-tok-1');
  assert.equal(result[0].price, 45000);
  assert.equal(result[0].currency, 'INR');
  assert.equal(result[0].journeys[0].stops, 0);
  assert.deepEqual(result[0].journeys[0].airlines, ['Air India']);
  assert.equal(result[1].journeys[0].stops, 1);
  assert.equal(result[1].journeys[0].from, 'Delhi (DEL)');
  assert.equal(result[1].journeys[0].to, 'London (LHR)');
  assert.deepEqual(result[1].journeys[0].airlines, ['Emirates']);
});

test('search sends route and Google Flights parameters to SerpAPI', async (t) => {
  const originalGet = axios.get;
  const originalKey = process.env.SERPAPI_API_KEY;
  const calls = [];

  process.env.SERPAPI_API_KEY = 'test-serp-key';
  axios.get = async (url, options) => {
    calls.push({ url, options });
    if (options.params.engine === 'google_flights_autocomplete') {
      return {
        data: {
          suggestions: options.params.q === 'Delhi'
            ? [{ name: 'Delhi, India', id: '/m/09f07', airports: [{ id: 'DEL', name: 'Delhi' }] }]
            : [{ name: 'London, UK', id: '/m/04jpl', airports: [{ id: 'LHR', name: 'London' }] }]
        }
      };
    }
    return { data: { best_flights: [], other_flights: [] } };
  };

  t.after(() => {
    axios.get = originalGet;
    if (originalKey === undefined) delete process.env.SERPAPI_API_KEY;
    else process.env.SERPAPI_API_KEY = originalKey;
  });

  const result = await searchFlights({
    from: 'Delhi',
    to: 'London',
    departDate: '2026-12-10',
    returnDate: '2026-12-18',
    adults: 2,
    cabinClass: 'BUSINESS'
  });

  assert.deepEqual(result, { origin: 'Delhi, India', destination: 'London, UK', flights: [] });
  assert.equal(calls.length, 3);
  const flightCall = calls[2];
  assert.equal(flightCall.url, 'https://serpapi.com/search');
  assert.equal(flightCall.options.params.engine, 'google_flights');
  assert.equal(flightCall.options.params.api_key, 'test-serp-key');
  assert.equal(flightCall.options.params.departure_id, '/m/09f07');
  assert.equal(flightCall.options.params.arrival_id, '/m/04jpl');
  assert.equal(flightCall.options.params.outbound_date, '2026-12-10');
  assert.equal(flightCall.options.params.return_date, '2026-12-18');
  assert.equal(flightCall.options.params.type, 1);
  assert.equal(flightCall.options.params.adults, 2);
  assert.equal(flightCall.options.params.travel_class, 3);
  assert.equal(flightCall.options.params.currency, 'INR');
});

test('search extracts direct IATA codes without extra autocomplete calls', async (t) => {
  const originalGet = axios.get;
  const originalKey = process.env.SERPAPI_API_KEY;
  const calls = [];

  process.env.SERPAPI_API_KEY = 'test-serp-key';
  axios.get = async (url, options) => {
    calls.push({ url, options });
    return { data: { best_flights: [], other_flights: [] } };
  };

  t.after(() => {
    axios.get = originalGet;
    if (originalKey === undefined) delete process.env.SERPAPI_API_KEY;
    else process.env.SERPAPI_API_KEY = originalKey;
  });

  const result = await searchFlights({
    from: 'Indira Gandhi International Airport (DEL) — Delhi, India',
    to: 'LHR',
    departDate: '2026-12-10',
    returnDate: '',
    adults: 1,
    cabinClass: 'ECONOMY'
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.params.departure_id, 'DEL');
  assert.equal(calls[0].options.params.arrival_id, 'LHR');
  assert.equal(calls[0].options.params.type, 2);
  assert.equal(calls[0].options.params.return_date, undefined);
  assert.equal(result.destination, 'LHR');
});
