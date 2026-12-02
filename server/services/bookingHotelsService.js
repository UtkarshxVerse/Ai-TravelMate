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
          ? 'Booking.com hotel search timed out. Please try again.'
          : status
            ? `Booking.com hotel search failed with HTTP ${status}. Please try again later.`
            : 'Could not connect to Booking.com hotel search. Check the server connection.';

  const failure = new Error(message);
  failure.statusCode = status === 429 ? 503 : 502;
  failure.upstreamStatus = status;
  throw failure;
}

async function bookingGet(path, params) {
  const key = process.env.RAPIDAPI_KEY || process.env['X-RapidAPI-Key'];
  const host = process.env.RAPIDAPI_HOST || process.env['X-RapidAPI-Host'] || 'booking-com15.p.rapidapi.com';
  if (!key) {
    const error = new Error('Hotel search is not configured. Set RAPIDAPI_KEY in server/.env.');
    error.statusCode = 503;
    throw error;
  }

  try {
    return await axios.get(`https://${host}/api/v1/hotels/${path}`, {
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
  const destinations = payload && payload.data;
  if (!Array.isArray(destinations)) {
    const error = new Error('Booking.com returned an unexpected destination search response.');
    error.statusCode = 502;
    throw error;
  }

  return destinations
    .filter((destination) => destination && destination.dest_id)
    .map((destination) => ({
      id: String(destination.dest_id),
      name: destination.name || destination.label || '',
      searchType: String(destination.search_type || destination.dest_type || 'CITY').toUpperCase()
    }));
}

function normalizeHotelResults(payload) {
  const data = payload && payload.data;
  const hotels = Array.isArray(data)
    ? data
    : data && (data.hotels || data.results || data.properties);
  if (!Array.isArray(hotels)) {
    const error = new Error('Booking.com returned an unexpected hotel search response.');
    error.statusCode = 502;
    throw error;
  }

  return hotels.map((result) => {
    const hotel = result.property || result;
    const breakdown = hotel.priceBreakdown || result.priceBreakdown || result.composite_price_breakdown || {};
    const gross = breakdown.grossPrice || breakdown.allInclusivePrice || breakdown.gross_amount || {};
    const rawPrice = gross.value ?? gross.amount ?? hotel.price ?? result.price;
    const numericPrice = Number(rawPrice);
    const photoUrls = hotel.photoUrls || result.photoUrls || [];

    return {
      id: String(result.hotel_id || hotel.id || result.id || ''),
      name: hotel.name || result.name || 'Hotel',
      photo: (Array.isArray(photoUrls) && photoUrls[0]) || hotel.mainPhoto || result.image || '',
      rating: hotel.reviewScore ?? hotel.review_score ?? result.reviewScore ?? 'N/A',
      price: rawPrice !== undefined && rawPrice !== null && Number.isFinite(numericPrice) ? Math.round(numericPrice) : null,
      currency: gross.currency || breakdown.currency || hotel.currency || result.currency || 'INR'
    };
  });
}

async function searchHotels({ city, checkin, checkout, adults, rooms }) {
  const destinationResponse = await bookingGet('searchDestination', { query: city });
  const [destination] = normalizeDestinations(destinationResponse.data);
  if (!destination) {
    const error = new Error(`No Booking.com destination found for "${city}".`);
    error.statusCode = 404;
    throw error;
  }

  const hotelResponse = await bookingGet('searchHotels', {
    dest_id: destination.id,
    search_type: destination.searchType,
    arrival_date: checkin,
    departure_date: checkout,
    adults,
    room_qty: rooms,
    page_number: 1,
    currency_code: 'INR',
    languagecode: 'en-us',
    units: 'metric',
    temperature_unit: 'c'
  });

  return normalizeHotelResults(hotelResponse.data);
}

module.exports = { searchHotels, normalizeDestinations, normalizeHotelResults };
