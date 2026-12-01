const mongoose = require('mongoose');
const Destination = require('../models/Destination');
const { resolveToDestination } = require('../services/placesService');

/**
 * Resolve any of these body shapes to a Destination doc (or null):
 *  { destinationId: "<ObjectId>" }                      — seeded / already-resolved
 *  { destinationId: "<place name>" }                     — non-ObjectId string = worldwide query
 *  { customDestination: "Kyoto" }                        — free-text, any place in the world
 *  { destinationName: "Reykjavik" }                      — alias of customDestination
 *  { worldwidePlace: {name,country,lat,lng,...} }        — place picked from /destinations/worldwide
 *  { place: {...} }                                      — alias of worldwidePlace
 * This is what lets trips & itineraries work for e.g. Kyoto, Reykjavik,
 * Cape Town or Queenstown even when they were never seeded.
 */
async function resolveDestinationFromBody(body = {}) {
  const place = body.worldwidePlace || body.place;
  if (place) return resolveToDestination(Destination, place);
  const query = body.customDestination || body.destinationName;
  if (query) return resolveToDestination(Destination, String(query));
  const id = body.destinationId || body.destination;
  if (id && mongoose.isValidObjectId(id)) return Destination.findById(id);
  if (id && typeof id === 'string') return resolveToDestination(Destination, id);
  if (id && typeof id === 'object') return resolveToDestination(Destination, id);
  return null;
}
module.exports = { resolveDestinationFromBody };
