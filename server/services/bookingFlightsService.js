const axios = require('axios');

function providerError(error) {
  if (!axios.isAxiosError(error)) throw error;

  const status = error.response && error.response.status;
  const message = status === 401
    ? 'RapidAPI rejected the configured key. Check RAPIDAPI_KEY in server/.env.'
    : status === 403
      ? 'RapidAPI denied this request. Confirm that your account is subscribed to the Booking.com API.'
      : status === 429
        ? 'RapidAPI request limit reached. Check your plan and try again later.'
        : error.code === 'ECONNABORTED'
          ? 'Booking.com flight search timed out. Please try again.'
          : status
            ? `Booking.com flight search failed with HTTP ${status}. Please try again later.`
            : 'Could not connect to Booking.com flight search. Check the server connection.';

  const failure = new Error(message);
  failure.statusCode = status === 429 ? 503 : 502;
  failure.upstreamStatus = status;
  throw failure;
}

async function bookingFlightGet(path, params) {
  const key = process.env.RAPIDAPI_KEY || process.env['X-RapidAPI-Key'];
  const host = process.env.RAPIDAPI_HOST || process.env['X-RapidAPI-Host'] || 'booking-com15.p.rapidapi.com';
  if (!key) {
    const error = new Error('Flight search is not configured. Set RAPIDAPI_KEY in server/.env.');
    error.statusCode = 503;
    throw error;
  }

  try {
    return await axios.get(`https://${host}/api/v1/flights/${path}`, {
      params,
      headers: {
        'X-RapidAPI-Key': key,
        'X-RapidAPI-Host': host
      },
      timeout: 15000
    });
  } catch (error) {
    providerError(error);
  }
}

function normalizeDestinations(payload) {
  const data = payload && payload.data;
  const destinations = Array.isArray(data) ? data : data && (data.destinations || data.results);
  if (!Array.isArray(destinations)) {
    const error = new Error('Booking.com returned an unexpected flight destination response.');
    error.statusCode = 502;
    throw error;
  }

  return destinations
    .filter((item) => item && (item.id || item.dest_id || item.code))
    .map((item) => ({
      id: String(item.id || item.dest_id || item.code),
      name: item.name || item.cityName || item.label || item.code || '',
      type: String(item.type || item.dest_type || '').toUpperCase(),
      label: item.label || [item.name || item.cityName || item.code, item.countryName].filter(Boolean).join(', ')
    }));
}

function airportLabel(airport) {
  if (typeof airport === 'string') return airport;
  return airport && (airport.name || airport.code || airport.cityName) || '';
}

function normalizeFlightResults(payload) {
  const data = payload && (payload.data || payload);
  const offers = data && (data.flightOffers || data.flights || data.offers || data.results);
  if (!Array.isArray(offers)) {
    const error = new Error('Booking.com returned an unexpected flight search response.');
    error.statusCode = 502;
    throw error;
  }

  return offers.map((offer, index) => {
    const segments = Array.isArray(offer.segments) ? offer.segments : [];
    const journeys = segments.map((segment) => {
      const legs = Array.isArray(segment.legs) && segment.legs.length ? segment.legs : [segment];
      const first = legs[0] || {};
      const last = legs[legs.length - 1] || {};
      const airlines = legs
        .flatMap((leg) => leg.carriersData || leg.carriers || [])
        .map((carrier) => carrier && (carrier.name || carrier.code))
        .filter(Boolean);

      return {
        from: airportLabel(first.departureAirport || segment.departureAirport),
        to: airportLabel(last.arrivalAirport || segment.arrivalAirport),
        departureTime: first.departureTime || segment.departureTime || '',
        arrivalTime: last.arrivalTime || segment.arrivalTime || '',
        durationMinutes: Number(segment.totalTime || segment.duration || first.duration || 0) || null,
        stops: Math.max(0, legs.length - 1),
        airlines: Array.from(new Set(airlines))
      };
    });

    const breakdown = offer.priceBreakdown || offer.price || {};
    const total = breakdown.total || breakdown;
    const numericPrice = total.value != null
      ? Number(total.value)
      : total.units != null
        ? Number(total.units) + Number(total.nanos || 0) / 1e9
        : Number(breakdown.amount || breakdown.value);

    return {
      id: String(offer.id || offer.token || `${index}-${numericPrice || 'flight'}`),
      price: Number.isFinite(numericPrice) ? numericPrice : null,
      currency: total.currencyCode || total.currency || breakdown.currencyCode || breakdown.currency || 'INR',
      journeys
    };
  });
}

function chooseDestination(destinations) {
  return destinations.find((item) => item.type === 'AIRPORT' || /AIRPORT/i.test(item.id)) || destinations[0];
}

async function suggestFlightLocations(query) {
  if (!query || String(query).trim().length < 2) return [];
  try {
    const response = await bookingFlightGet('searchDestination', { query: String(query).trim() });
    const destinations = normalizeDestinations(response.data);
    return destinations
      .filter((item) => item.type === 'AIRPORT' || /AIRPORT/i.test(item.id))
      .slice(0, 8);
  } catch (error) {
    if (error.upstreamStatus === 429) return [];
    throw error;
  }
}

async function searchFlights({ from, to, departDate, returnDate, adults, cabinClass }) {
  const originResponse = await bookingFlightGet('searchDestination', { query: from });
  const destinationResponse = await bookingFlightGet('searchDestination', { query: to });
  const origin = chooseDestination(normalizeDestinations(originResponse.data));
  const destination = chooseDestination(normalizeDestinations(destinationResponse.data));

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

  const params = {
    fromId: origin.id,
    toId: destination.id,
    departDate,
    pageNo: 1,
    adults,
    sort: 'BEST',
    cabinClass,
    currency_code: 'INR'
  };
  if (returnDate) params.returnDate = returnDate;

  const response = await bookingFlightGet('searchFlights', params);
  return {
    origin: origin.label || origin.name,
    destination: destination.label || destination.name,
    flights: normalizeFlightResults(response.data)
  };
}

module.exports = { searchFlights, suggestFlightLocations, normalizeDestinations, normalizeFlightResults };
