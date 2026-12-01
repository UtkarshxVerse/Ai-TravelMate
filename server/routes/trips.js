const express = require('express'); const asyncHandler = require('express-async-handler');
const Trip = require('../models/Trip'); const Destination = require('../models/Destination'); const { protect } = require('../middleware/auth');
const { resolveDestinationFromBody } = require('../utils/resolveDestination');
const { getPlaceCover } = require('../services/placeCoverService');
const router = express.Router(); router.use(protect);

function memberRole(trip, userId) {
  if (!trip) return null;
  if (String(trip.owner) === String(userId)) return 'owner';
  const member = (trip.members || []).find(m => m.user && String(m.user._id || m.user) === String(userId));
  return member ? member.role : null;
}

async function requireTrip(req, res, allowedRoles) {
  const trip = await Trip.findById(req.params.id).populate('members.user', 'name email');
  if (!trip) { res.status(404); throw new Error('Trip not found'); }
  const role = memberRole(trip, req.user._id);
  if (!role || (allowedRoles && !allowedRoles.includes(role))) {
    res.status(403); throw new Error('Not authorized to access this trip');
  }
  return trip;
}

/**
 * Attach a cover image to a trip response.
 * coverUrl resolution order:
 *  1. destination.coverUrl (persisted Wikimedia cover / mirrored hero)
 *  2. destination.images[0] (curated seeded gallery hero)
 *  3. a freshly fetched Wikimedia cover for destination.name / customDestination
 * Case 3 lazily BACKFILLS the Destination doc (coverUrl/coverSourceUrl, and
 * images[0] when its gallery is empty) so the fetch happens only once.
 * For trips with only a free-text customDestination (no Destination doc),
 * the fetched cover is returned on the response without persisting.
 * Clients fall back to a gradient + place-name banner when coverUrl is null —
 * a trip card must never render blank/broken.
 */
async function withTripCover(tripDoc) {
  const trip = tripDoc.toObject ? tripDoc.toObject() : { ...tripDoc };
  const dest = trip.destination && typeof trip.destination === 'object' ? trip.destination : null;
  let coverUrl = (dest && (dest.coverUrl || (dest.images && dest.images[0]))) || null;
  let coverSourceUrl = (dest && dest.coverSourceUrl) || null;
  if (!coverUrl) {
    const placeName = (dest && dest.name) || trip.customDestination || '';
    if (placeName) {
      try {
        const cover = await getPlaceCover(placeName);
        if (cover && cover.coverUrl) {
          coverUrl = cover.coverUrl; coverSourceUrl = cover.coverSourceUrl;
          if (dest && dest._id) {
            await Destination.findByIdAndUpdate(dest._id, {
              coverUrl, coverSourceUrl,
              ...((!dest.images || !dest.images.length) ? { images: [coverUrl] } : {})
            });
            dest.coverUrl = coverUrl; dest.coverSourceUrl = coverSourceUrl;
            if (!dest.images || !dest.images.length) dest.images = [coverUrl];
            trip.destination = dest;
          }
        }
      } catch (e) { /* cover is best-effort — gradient fallback on the client */ }
    }
  }
  trip.coverUrl = coverUrl;
  trip.coverSourceUrl = coverSourceUrl;
  return trip;
}

router.get('/', asyncHandler(async (req, res) => { const trips = await Trip.find({ $or: [{ owner: req.user._id }, { 'members.user': req.user._id }] }).populate('destination').populate('members.user', 'name email').sort({ updatedAt: -1 }); res.json(await Promise.all(trips.map(withTripCover))); }));
// Create — accepts destinationId (seeded), customDestination ("Kyoto"), or worldwidePlace {...}.
// Worldwide/custom places are find-or-created as Destination docs first, so the trip
// then works with itineraries, hotels, weather and maps exactly like a seeded trip.
router.post('/', asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.customDestination || body.destinationName || body.worldwidePlace || body.place || (body.destination && typeof body.destination !== 'string') || (typeof body.destination === 'string' && body.destination.length && !/^[a-f\d]{24}$/i.test(body.destination))) {
    const dest = await resolveDestinationFromBody(body);
    if (dest) { body.destination = dest._id; if (!body.customDestination) body.customDestination = dest.displayName || dest.name; }
  }
  delete body.worldwidePlace; delete body.place; delete body.destinationName;
  const trip = await Trip.create({ ...body, owner: req.user._id, members: [{ user: req.user._id, role: 'owner', name: req.user.name, email: req.user.email }] });
  res.status(201).json(await withTripCover(await trip.populate('destination')));
}));
router.get('/:id', asyncHandler(async (req, res) => { const t = await requireTrip(req, res); await t.populate('destination'); res.json(await withTripCover(t)); }));
router.put('/:id', asyncHandler(async (req, res) => {
  await requireTrip(req, res, ['owner', 'editor']);
  const body = { ...req.body };
  delete body.owner;
  delete body.members;
  delete body.comments;
  delete body.votes;
  if (body.customDestination || body.worldwidePlace) { const dest = await resolveDestinationFromBody(body); if (dest) body.destination = dest._id; delete body.worldwidePlace; }
  const t = await Trip.findByIdAndUpdate(req.params.id, body, { new: true }).populate('destination'); res.json(t ? await withTripCover(t) : t);
}));
router.delete('/:id', asyncHandler(async (req, res) => { await requireTrip(req, res, ['owner']); await Trip.findByIdAndDelete(req.params.id); res.json({ message: 'Trip deleted' }); }));
router.post('/:id/members', asyncHandler(async (req, res) => {
  const t = await requireTrip(req, res, ['owner']);
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const User = require('../models/User');
  const user = email ? await User.findOne({email: email.toLowerCase()}) : null;
  const memberName = name || (user && user.name) || '';
  if (!memberName) { res.status(400); throw new Error('A member name is required'); }
  const duplicate = t.members.some(m =>
    (user && m.user && String(m.user._id || m.user) === String(user._id)) ||
    String(m.name || '').trim().toLowerCase() === memberName.toLowerCase()
  );
  if (duplicate) { res.status(409); throw new Error('A trip member with this name already exists'); }
  const role = ['viewer', 'editor'].includes(req.body.role) ? req.body.role : 'viewer';
  t.members.push({ user: user ? user._id : undefined, role, name: memberName, email: user ? user.email : undefined });
  await t.save(); res.json(t);
}));
router.delete('/:id/members/:memberId', asyncHandler(async (req, res) => { const t = await requireTrip(req, res, ['owner']); t.members = t.members.filter(m => String(m._id) !== req.params.memberId); await t.save(); res.json(t); }));
router.post('/:id/comments', asyncHandler(async (req, res) => { const t = await requireTrip(req, res); if (!req.body.text?.trim()) { res.status(400); throw new Error('Comment text is required'); } t.comments.push({ user: req.user._id, name: req.user.name, text: req.body.text.trim() }); await t.save(); res.json(t); }));
router.post('/:id/vote', asyncHandler(async (req, res) => { const t = await requireTrip(req, res); if (![1,-1].includes(Number(req.body.vote))) { res.status(400); throw new Error('Vote must be 1 or -1'); } const ex = t.votes.find(v => v.activityId === req.body.activityId && String(v.user) === String(req.user._id)); if (ex) ex.vote = Number(req.body.vote); else t.votes.push({ activityId: req.body.activityId, activityTitle: req.body.activityTitle, user: req.user._id, vote: Number(req.body.vote) }); await t.save(); res.json(t); }));
module.exports = router;
