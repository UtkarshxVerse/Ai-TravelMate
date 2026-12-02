const test = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');
const { searchFlights, suggestFlightLocations, normalizeDestinations, normalizeFlightResults } = require('../services/bookingFlightsService');

test('normalizes flight destinations', () => {
  assert.deepEqual(normalizeDestinations({
    data: [{ id: 'AIRPORT.DEL', type: 'AIRPORT', name: 'Delhi', countryName: 'India' }]
  }), [{
    id: 'AIRPORT.DEL',
    name: 'Delhi',
    type: 'AIRPORT',
    label: 'Delhi, India'
  }]);
});

test('suggests airport destinations for a typed location', async (t) => {
  const originalGet = axios.get;
  const originalKey = process.env.RAPIDAPI_KEY;
  const originalHost = process.env.RAPIDAPI_HOST;

  process.env.RAPIDAPI_KEY = 'test-key';
  process.env.RAPIDAPI_HOST = 'booking-com15.p.rapidapi.com';
  axios.get = async (url, options) => {
    assert.equal(url, 'https://booking-com15.p.rapidapi.com/api/v1/flights/searchDestination');
    assert.equal(options.params.query, 'Delhi');
    return {
      data: {
        data: [
          { id: 'CITY.DEL', type: 'CITY', name: 'Delhi' },
          { id: 'AIRPORT.DEL', type: 'AIRPORT', name: 'Indira Gandhi International Airport', countryName: 'India' }
        ]
      }
    };
  };

  t.after(() => {
    axios.get = originalGet;
    if (originalKey === undefined) delete process.env.RAPIDAPI_KEY;
    else process.env.RAPIDAPI_KEY = originalKey;
    if (originalHost === undefined) delete process.env.RAPIDAPI_HOST;
    else process.env.RAPIDAPI_HOST = originalHost;
  });

  assert.deepEqual(await suggestFlightLocations('Delhi'), [{
    id: 'AIRPORT.DEL',
    name: 'Indira Gandhi International Airport',
    type: 'AIRPORT',
    label: 'Indira Gandhi International Airport, India'
  }]);
});

test('normalizes flight offers', () => {
  const result = normalizeFlightResults({
    data: {
      flightOffers: [{
        id: 'flight-1',
        segments: [{
          totalTime: 180,
          legs: [{
            departureAirport: { name: 'Delhi', code: 'DEL' },
            arrivalAirport: { name: 'London', code: 'LHR' },
            departureTime: '2026-12-10T09:00:00',
            arrivalTime: '2026-12-10T14:30:00',
            carriersData: [{ name: 'Example Air' }]
          }]
        }],
        priceBreakdown: { total: { units: 45000, nanos: 500000000, currencyCode: 'INR' } }
      }]
    }
  });

  assert.equal(result[0].id, 'flight-1');
  assert.equal(result[0].price, 45000.5);
  assert.equal(result[0].currency, 'INR');
  assert.equal(result[0].journeys[0].stops, 0);
  assert.deepEqual(result[0].journeys[0].airlines, ['Example Air']);
});

test('search sends the route and flight parameters', async (t) => {
  const originalGet = axios.get;
  const originalKey = process.env.RAPIDAPI_KEY;
  const originalHost = process.env.RAPIDAPI_HOST;
  const calls = [];

  process.env.RAPIDAPI_KEY = 'test-key';
  process.env.RAPIDAPI_HOST = 'booking-com15.p.rapidapi.com';
  axios.get = async (url, options) => {
    calls.push({ url, options });
    if (url.endsWith('/searchDestination')) {
      return {
        data: {
          data: options.params.query === 'Delhi'
            ? [{ id: 'AIRPORT.DEL', type: 'AIRPORT', name: 'Delhi' }]
            : [{ id: 'AIRPORT.LHR', type: 'AIRPORT', name: 'London' }]
        }
      };
    }
    return { data: { data: { flightOffers: [] } } };
  };

  t.after(() => {
    axios.get = originalGet;
    if (originalKey === undefined) delete process.env.RAPIDAPI_KEY;
    else process.env.RAPIDAPI_KEY = originalKey;
    if (originalHost === undefined) delete process.env.RAPIDAPI_HOST;
    else process.env.RAPIDAPI_HOST = originalHost;
  });

  const result = await searchFlights({
    from: 'Delhi',
    to: 'London',
    departDate: '2026-12-10',
    returnDate: '2026-12-18',
    adults: 2,
    cabinClass: 'BUSINESS'
  });

  assert.deepEqual(result, { origin: 'Delhi', destination: 'London', flights: [] });
  assert.equal(calls.length, 3);
  assert.equal(calls[0].options.params.query, 'Delhi');
  assert.equal(calls[2].options.params.fromId, 'AIRPORT.DEL');
  assert.equal(calls[2].options.params.toId, 'AIRPORT.LHR');
  assert.equal(calls[2].options.params.departDate, '2026-12-10');
  assert.equal(calls[2].options.params.returnDate, '2026-12-18');
  assert.equal(calls[2].options.params.adults, 2);
  assert.equal(calls[2].options.params.cabinClass, 'BUSINESS');
  assert.equal(calls[2].options.params.currency_code, 'INR');
});
