const express = require('express'); const asyncHandler = require('express-async-handler');
const Destination = require('../models/Destination'); const { getForecast, weatherAwareTips } = require('../services/weatherService');
const { resolveToDestination } = require('../services/placesService');
const router = express.Router();
// Coordinate-based weather for ANY worldwide place, no Destination doc needed:
// GET /api/weather/by-coords?lat=35.01&lng=135.76&name=Kyoto&days=5
router.get('/by-coords', asyncHandler(async (req, res) => {
  const lat = Number(req.query.lat); const lng = Number(req.query.lng != null ? req.query.lng : req.query.lon);
  if (Number.isNaN(lat) || Number.isNaN(lng)) { res.status(400); throw new Error('lat and lng query params are required'); }
  const place = { name: req.query.name || 'Place', country: req.query.country || '', coordinates: { lat, lng } };
  const forecast = getForecast(place, Number(req.query.days) || 5, req.query.startDate);
  res.json({ destination: { name: place.name, country: place.country, coordinates: place.coordinates, source: 'worldwide' }, forecast, tips: weatherAwareTips(forecast), source: 'mock (coordinate-based) - replace with Open-Meteo/OpenWeatherMap in production' });
}));
// Resolve any place name, then return its weather: GET /api/weather/by-place?q=Reykjavik
router.get('/by-place', asyncHandler(async (req, res) => {
  if (!req.query.q) { res.status(400); throw new Error('q query param is required'); }
  const d = await resolveToDestination(Destination, String(req.query.q));
  const forecast = getForecast(d, Number(req.query.days) || 5, req.query.startDate);
  res.json({ destination: { _id: d._id, name: d.name, country: d.country, coordinates: d.coordinates, source: d.source }, forecast, tips: weatherAwareTips(forecast), source: 'mock (coordinate-based)' });
}));
// Existing route: weather for a Destination _id — works for seeded AND resolved worldwide destinations.
router.get('/:destinationId', asyncHandler(async (req, res) => { const d = await Destination.findById(req.params.destinationId); if (!d) { res.status(404); throw new Error('Destination not found'); } const forecast = getForecast(d, Number(req.query.days) || 5, req.query.startDate); res.json({ destination: { _id: d._id, name: d.name, country: d.country, coordinates: d.coordinates, source: d.source }, forecast, tips: weatherAwareTips(forecast), source: 'mock (coordinate-based) - replace with Open-Meteo/OpenWeatherMap in production' }); }));
module.exports = router;
