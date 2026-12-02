const express = require('express');
const asyncHandler = require('express-async-handler');
const { searchFlights, suggestFlightLocations } = require('../services/bookingFlightsService');

const router = express.Router();

function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
    && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}

router.get('/suggest', asyncHandler(async (req, res) => {
  const query = String(req.query.q || '').trim();
  if (!query) return res.json([]);
  if (query.length > 100) {
    res.status(400);
    throw new Error('Airport query must be 100 characters or fewer');
  }
  return res.json(await suggestFlightLocations(query));
}));

router.get('/search', asyncHandler(async (req, res) => {
  const from = String(req.query.from || '').trim();
  const to = String(req.query.to || '').trim();
  const departDate = String(req.query.departDate || '');
  const returnDate = String(req.query.returnDate || '');
  const adults = Number(req.query.adults || 1);
  const cabinClass = String(req.query.cabinClass || 'ECONOMY').toUpperCase();

  if (!from || !to) {
    res.status(400);
    throw new Error('From and to locations are required');
  }
  if (from.length > 100 || to.length > 100) {
    res.status(400);
    throw new Error('Flight locations must be 100 characters or fewer');
  }
  if (from.toLowerCase() === to.toLowerCase()) {
    res.status(400);
    throw new Error('Departure and arrival locations must be different');
  }
  if (!validDate(departDate) || (returnDate && (!validDate(returnDate) || returnDate <= departDate))) {
    res.status(400);
    throw new Error('Enter a valid departure date and a return date after departure');
  }
  if (!Number.isInteger(adults) || adults < 1 || adults > 9) {
    res.status(400);
    throw new Error('Adults must be between 1 and 9');
  }
  if (!['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST'].includes(cabinClass)) {
    res.status(400);
    throw new Error('Choose a valid cabin class');
  }

  try {
    return res.json(await searchFlights({ from, to, departDate, returnDate, adults, cabinClass }));
  } catch (error) {
    if (error.upstreamStatus === 429) {
      res.status(503);
      throw new Error('RapidAPI flight search limit reached. Please try again later.');
    }
    if (error.statusCode) res.status(error.statusCode);
    throw error;
  }
}));

module.exports = router;
