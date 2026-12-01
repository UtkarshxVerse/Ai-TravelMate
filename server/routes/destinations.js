const express = require('express');
const asyncHandler = require('express-async-handler');
const Destination = require('../models/Destination');
const { semanticSearch } = require('../services/ai/semanticSearch');
const { recommend } = require('../services/ai/recommender');
const { searchWorldwide, resolveToDestination, ensureCover } = require('../services/placesService');
const { getPlaceCover } = require('../services/placeCoverService');
const { optionalAuth } = require('../middleware/auth');
const router = express.Router();

// Attach worldwide fallback results (clearly tagged source:'worldwide') when
// local DB matches are few/none, so search is NOT limited to seeded places.
async function withWorldwideFallback(localResults, query, limit = 10) {
  if (!query || localResults.length >= 3) return localResults;
  try {
    const world = await searchWorldwide(query, limit);
    const localNames = new Set(localResults.map(r => {
      const d = r.destination || r;
      return `${(d.name || '').toLowerCase()}|${(d.country || '').toLowerCase()}`;
    }));
    const extra = world
      .filter(p => !localNames.has(`${p.name.toLowerCase()}|${(p.country || '').toLowerCase()}`))
      .map(p => ({ destination: p, score: null, source: 'worldwide', reason: 'Worldwide result (not a featured destination yet) — resolve it to plan a trip there.' }));
    return [...localResults, ...extra].slice(0, limit + extra.length);
  } catch (e) { return localResults; }
}

// List + normal search. ?search= also falls back to worldwide geocoding.
router.get('/', asyncHandler(async (req, res) => {
  const q = {};
  if (req.query.country) q.country = req.query.country;
  if (req.query.tag) q.tags = req.query.tag;
  let list;
  if (req.query.search) {
    const rx = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    list = await Destination.find({ $or: [{ name: rx }, { country: rx }, { tags: rx }, { displayName: rx }] }).sort({ popularity: -1 });
  } else {
    list = await Destination.find(q).sort({ popularity: -1 });
  }
  if (req.query.maxDailyCost) list = list.filter(d => d.avgDailyCost <= Number(req.query.maxDailyCost));
  if (req.query.search && list.length < 3) {
    // Return plain worldwide place objects alongside DB docs, each tagged source:'worldwide'.
    const wrapped = list.map(d => { const o = d.toObject(); o.source = o.source || 'seeded'; return o; });
    try {
      const world = await searchWorldwide(req.query.search, 10);
      const names = new Set(wrapped.map(d => d.name.toLowerCase()));
      return res.json([...wrapped, ...world.filter(p => !names.has(p.name.toLowerCase()))]);
    } catch (e) { /* fall through to local-only */ }
  }
  res.json(list);
}));

// 🌍 Worldwide search — ANY place in the entire world (Nominatim + Open-Meteo, no key).
// GET /api/destinations/worldwide?q=Kyoto
router.get('/worldwide', asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) { res.status(400); throw new Error('Query param q (min 2 chars) is required'); }
  const results = await searchWorldwide(q, Number(req.query.limit) || 10);
  res.json({ query: q, source: 'worldwide', provider: 'OpenStreetMap Nominatim (+ Open-Meteo fallback)', results });
}));

// 🌍 Resolve — find-or-create a Destination doc for any worldwide place.
// POST /api/destinations/resolve  { query: "Kyoto" }  OR  { place: {name,country,lat,lng,...} }
// After resolving, trips / itineraries / hotels / weather / maps all work with its _id.
router.post('/resolve', asyncHandler(async (req, res) => {
  const input = (req.body && (req.body.place || req.body.query)) || null;
  if (!input) { res.status(400); throw new Error('Provide { query } or { place }'); }
  const dest = await resolveToDestination(Destination, input);
  res.status(200).json(dest);
}));

// Semantic search over seeded/resolved destinations + worldwide fallback.
router.get('/search/semantic', asyncHandler(async (req, res) => {
  const all = await Destination.find({});
  const limit = Number(req.query.limit) || 10;
  const local = semanticSearch(all, req.query.q || '', limit);
  const results = await withWorldwideFallback(local, req.query.q || '', limit);
  res.json({ query: req.query.q, results, worldwideFallbackUsed: results.length > local.length });
}));
router.post('/semantic-search', asyncHandler(async (req, res) => {
  const all = await Destination.find({});
  const query = req.body.query || '';
  const local = semanticSearch(all, query, req.body.limit || 10);
  const results = await withWorldwideFallback(local, query, req.body.limit || 10);
  res.json({ query, results, worldwideFallbackUsed: results.length > local.length });
}));

router.get('/recommendations/me', optionalAuth, asyncHandler(async (req, res) => {
  const all = await Destination.find({});
  const prefs = { interests: req.user ? req.user.interests : [], budgetPerDay: Number(req.query.budgetPerDay) || 5000, month: Number(req.query.month) || new Date().getMonth() + 1 };
  if (req.query.interests) prefs.interests = req.query.interests.split(',');
  res.json(recommend(all, prefs, Number(req.query.limit) || 10));
}));

// 🖼️ Place cover — a real photo for ANY place name (seeded or worldwide).
// GET /api/destinations/cover?q=Munnar -> { query, coverUrl, coverSourceUrl, title }
// Fetches from Wikimedia Commons (Wikipedia fallback) via placeCoverService.
// If a matching Destination doc exists and has no cover yet, the fetched
// cover is persisted on it (and pushed as images[0] when its gallery is empty).
// NOTE: registered before /:id so "cover" is not treated as an id.
router.get('/cover', asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) { res.status(400); throw new Error('Query param q (min 2 chars) is required'); }
  const cover = await getPlaceCover(q);
  if (!cover) return res.json({ query: q, coverUrl: null, coverSourceUrl: null, title: null });
  const rx = new RegExp(`^${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  const dest = await Destination.findOne({ $or: [{ name: rx }, { displayName: rx }] });
  if (dest && !dest.coverUrl) {
    dest.coverUrl = cover.coverUrl; dest.coverSourceUrl = cover.coverSourceUrl;
    if (!dest.images || !dest.images.length) dest.images = [cover.coverUrl];
    await dest.save();
  }
  res.json({ query: q, ...cover });
}));

// 🖼️ Cover for one destination by id — lazily backfills from Wikimedia when missing.
// GET /api/destinations/:id/cover
router.get('/:id/cover', asyncHandler(async (req, res) => {
  const d = await Destination.findById(req.params.id);
  if (!d) { res.status(404); throw new Error('Destination not found'); }
  await ensureCover(d);
  res.json({ destination: d._id, name: d.name, coverUrl: d.coverUrl || (d.images && d.images[0]) || null, coverSourceUrl: d.coverSourceUrl || null });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const d = await Destination.findById(req.params.id);
  if (!d) { res.status(404); throw new Error('Destination not found'); }
  res.json(d);
}));
router.post('/', asyncHandler(async (req, res) => { const d = await Destination.create(req.body); res.status(201).json(d); }));
module.exports = router;
