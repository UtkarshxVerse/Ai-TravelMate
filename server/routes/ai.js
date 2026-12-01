const express = require('express'); const asyncHandler = require('express-async-handler');
const Destination = require('../models/Destination'); const Hotel = require('../models/Hotel'); const { generateItinerary } = require('../services/ai/itineraryGenerator'); const { recommend, recommendHotels } = require('../services/ai/recommender'); const { semanticSearch } = require('../services/ai/semanticSearch'); const { protect, optionalAuth } = require('../middleware/auth');
const { resolveDestinationFromBody } = require('../utils/resolveDestination');
const { searchWorldwide } = require('../services/placesService');
const router = express.Router();
// Itinerary for a seeded destinationId OR any worldwide place (customDestination / worldwidePlace).
router.post('/itinerary', protect, asyncHandler(async (req, res) => {
  const dest = await resolveDestinationFromBody(req.body);
  if (!dest) { res.status(400); throw new Error('destinationId, customDestination, or worldwidePlace required'); }
  res.json(await generateItinerary({ destination: dest, ...req.body }));
}));
router.post('/recommend', optionalAuth, asyncHandler(async (req, res) => { const dests = await Destination.find({}); const hotels = req.body.destinationId ? await Hotel.find({ destination: req.body.destinationId }) : []; res.json({ destinations: recommend(dests, req.body, req.body.limit || 10), hotels: recommendHotels(hotels, req.body) }); }));
async function semanticWithFallback(query, limit) {
  const all = await Destination.find({});
  const local = semanticSearch(all, query || '', limit);
  if (local.length >= 3 || !query) return { results: local, worldwideFallbackUsed: false };
  try {
    const world = await searchWorldwide(query, limit);
    const names = new Set(local.map(r => (r.destination.name || '').toLowerCase()));
    const extra = world.filter(p => !names.has(p.name.toLowerCase())).map(p => ({ destination: p, score: null, source: 'worldwide' }));
    return { results: [...local, ...extra], worldwideFallbackUsed: extra.length > 0 };
  } catch (e) { return { results: local, worldwideFallbackUsed: false }; }
}
router.post('/semantic-search', asyncHandler(async (req, res) => { const { results, worldwideFallbackUsed } = await semanticWithFallback(req.body.query || '', req.body.limit || 10); res.json({ query: req.body.query, results, worldwideFallbackUsed }); }));
router.get('/semantic-search', asyncHandler(async (req, res) => { const { results, worldwideFallbackUsed } = await semanticWithFallback(req.query.q || '', 10); res.json({ query: req.query.q, results, worldwideFallbackUsed }); }));
module.exports = router;
