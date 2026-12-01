const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  country: { type: String, required: true },
  state: String,
  description: { type: String, required: true },
  tags: [String],
  coordinates: { lat: { type: Number, required: true }, lng: { type: Number, required: true } },
  avgDailyCost: { type: Number, default: 3000 },
  budgetRange: { min: Number, max: Number },
  bestMonths: [Number],
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  popularity: { type: Number, default: 50 },
  images: [String], // interactive gallery: [hero, ...photos] — client ImageGallery/HeroCarousel consume the whole array; [0] stays the hero for backwards compat
  // Place cover: a real photo fetched for ANY place (incl. worldwide-resolved
  // ones with no curated gallery) by services/placeCoverService.js from
  // Wikimedia Commons/Wikipedia. coverSourceUrl is the photo's source page,
  // shown as a credit link in the UI. Kept alongside images[] for compat —
  // when a cover is fetched for a place with no gallery, it is also images[0].
  coverUrl: String,
  coverSourceUrl: String,
  highlights: [String],
  indoorActivities: [String],
  outdoorActivities: [String],
  cuisine: [String],
  language: String,
  currency: String,
  // Worldwide search: seeded destinations are only *featured examples*.
  // Any place on Earth resolved via placesService is stored with source:'worldwide'.
  source: { type: String, enum: ['seeded', 'worldwide', 'user'], default: 'seeded' },
  placeId: { type: String, index: true }, // e.g. "nominatim:12345" / "open-meteo:1857910"
  displayName: String, // full geocoder display name, e.g. "Kyoto, Kansai, Japan"
  city: String,
  region: String
}, { timestamps: true });
schema.index({ name: 'text', description: 'text', tags: 'text', country: 'text' });
module.exports = mongoose.model('Destination', schema);
