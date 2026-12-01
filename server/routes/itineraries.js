const express = require('express'); const asyncHandler = require('express-async-handler');
const Itinerary = require('../models/Itinerary'); const Trip = require('../models/Trip'); const Destination = require('../models/Destination'); const { generateItinerary, buildItineraryPrompt } = require('../services/ai/itineraryGenerator'); const { protect } = require('../middleware/auth');
const { resolveDestinationFromBody } = require('../utils/resolveDestination');
const { getDestinationPlaces } = require('../services/nearbyPlacesService');
const router = express.Router();
// Generate — accepts destinationId, OR customDestination:"Kyoto", OR worldwidePlace:{...},
// OR a tripId whose trip already points at a (possibly worldwide) destination.
router.post('/generate', protect, asyncHandler(async (req, res) => {
  const { tripId, days, budget, travelers, interests, pace, startDate } = req.body;
  const trip = tripId ? await Trip.findById(tripId) : null;
  if (trip) {
    const member = (trip.members || []).some(m => m.user && String(m.user) === String(req.user._id));
    if (String(trip.owner) !== String(req.user._id) && !member) {
      res.status(403); throw new Error('Not authorized to access this trip');
    }
  }
  let dest = null;
  if (req.body.destinationId || req.body.customDestination || req.body.destinationName || req.body.worldwidePlace || req.body.place) {
    dest = await resolveDestinationFromBody(req.body);
  }
  if (!dest && trip && trip.destination) dest = await Destination.findById(trip.destination);
  if (!dest && trip && trip.customDestination) dest = await resolveDestinationFromBody({ customDestination: trip.customDestination });
  if (!dest) { res.status(400); throw new Error('Destination required — pass destinationId, customDestination (any place in the world), or worldwidePlace'); }
  if (trip && !trip.destination) { trip.destination = dest._id; if (!trip.customDestination) trip.customDestination = dest.displayName || dest.name; await trip.save(); }
  const numDays = days || (trip && trip.startDate && trip.endDate ? Math.max(1, Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / 86400000) + 1) : 3);
  const generationContext = { destination: dest, days: numDays, budget: budget || trip?.budget || 50000, travelers: travelers || trip?.travelers || 2, interests: interests || trip?.interests || [], pace: pace || trip?.pace || 'moderate', startDate: startDate || trip?.startDate };
  const places = await getDestinationPlaces(dest);
  const result = await generateItinerary({ ...generationContext, places });
  let saved = result;
  if (trip) { saved = await Itinerary.create({ trip: trip._id, destination: dest._id, generatedBy: result.generatedBy, summary: result.summary, days: result.days, tips: result.tips, budgetBreakdown: result.budgetBreakdown, prompt: JSON.stringify(buildItineraryPrompt({ ...generationContext, places })) }); }
  res.status(201).json(saved);
}));
router.get('/trip/:tripId', protect, asyncHandler(async (req, res) => { res.json(await Itinerary.find({ trip: req.params.tripId }).sort({ createdAt: -1 })); }));
router.get('/:id', protect, asyncHandler(async (req, res) => { res.json(await Itinerary.findById(req.params.id)); }));
module.exports = router;
