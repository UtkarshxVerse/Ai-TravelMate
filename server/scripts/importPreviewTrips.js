/**
 * Import the EXACT trips + itineraries from the AI TravelMate live preview.
 *
 * The preview generated its itineraries with the platform AI and saved them
 * per trip; this script copies two of those trips (Goa "Mannaur" and
 * "Scotland trip") — itinerary items word for word, members and expenses —
 * from server/data/previewTrips.json into your local MongoDB, in the exact
 * shapes the MERN models / TripDetail page already use.
 *
 * Usage (from the server/ folder, after `npm run seed` so the demo user
 * and the seeded Goa destination exist):
 *   node scripts/importPreviewTrips.js
 *
 * Safe to re-run: a trip whose title + startDate already exists for the
 * target user is skipped. Nothing is ever deleted or overwritten.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Destination = require('../models/Destination');
const Trip = require('../models/Trip');
const Itinerary = require('../models/Itinerary');
const Expense = require('../models/Expense');
const previewTrips = require('../data/previewTrips.json');

// Preview activity category -> Itinerary activity `type` enum.
const TYPE_MAP = { sightseeing: 'sightseeing', food: 'food', culture: 'culture', adventure: 'adventure', relaxation: 'relaxation', shopping: 'shopping', transport: 'transport', stay: 'stay', beach: 'relaxation', market: 'shopping', nature: 'sightseeing', heritage: 'culture', museum: 'culture', entertainment: 'relaxation', mountains: 'adventure' };
// Preview expense category -> Expense `category` enum (lowercase in the model).
const CAT_MAP = { food: 'food', transport: 'transport', stay: 'stay', activities: 'activities', shopping: 'shopping', misc: 'misc' };
const SLOT_TIME = { Morning: '09:00', Lunch: '13:00', Afternoon: '15:30', Evening: '19:00' };

async function findTargetUser() {
  let user = await User.findOne({ email: 'demo@travelmate.ai' });
  if (user) { console.log(`Target user: demo user (${user.email})`); return user; }
  user = await User.findOne({}).sort({ createdAt: 1 });
  if (user) console.log(`No demo user found — importing for the first user instead (${user.email}). Run \`npm run seed\` first if you wanted the demo account.`);
  return user;
}

async function resolveDestination(t) {
  // Seeded place (Goa): link the seeded Destination doc.
  const baseName = (t.destinationName || '').split(',')[0].trim();
  let dest = await Destination.findOne({ name: baseName });
  if (dest) return dest;
  // Custom / worldwide place (Scotland): follow the code's existing
  // worldwide-resolve path, which find-or-creates a Destination doc.
  try {
    const { resolveDestinationFromBody } = require('../utils/resolveDestination');
    dest = await resolveDestinationFromBody({ customDestination: t.destinationName });
    if (dest) return dest;
  } catch (e) { console.warn('Worldwide resolve failed:', e.message); }
  return null;
}

async function importTrip(t, user) {
  const startDate = new Date(t.startDate);
  const existing = await Trip.findOne({ owner: user._id, title: t.title, startDate });
  if (existing) { console.log(`SKIP "${t.title}" — already imported (trip ${existing._id}).`); return 'skipped'; }

  const dest = await resolveDestination(t);
  const memberDocs = t.members.map((name, i) => name === 'You'
    ? { user: user._id, role: 'owner', name: user.name, email: user.email }
    : { role: i === 0 ? 'owner' : 'editor', name });
  // The preview calls the account holder "You"; expenses settle by member NAME,
  // so keep the owner's member name as "You" for exact split parity.
  if (memberDocs[0]) memberDocs[0].name = 'You';

  const trip = await Trip.create({
    title: t.title,
    destination: dest ? dest._id : undefined,
    customDestination: t.destinationName,
    owner: user._id,
    members: memberDocs,
    startDate,
    endDate: new Date(t.endDate),
    budget: t.budget,
    travelers: t.travelers,
    interests: String(t.interests || '').split(',').map(s => s.trim()).filter(Boolean),
    status: 'planning'
  });

  // Itinerary — mirror routes/itineraries.js saved shape: days[] grouped by
  // dayNumber, each with activities[] {time,title,description,type,cost,coordinates}
  // and estimatedCost = that day's per-person total. Descriptions verbatim.
  const byDay = {};
  for (const item of t.itinerary) (byDay[item.dayNumber] = byDay[item.dayNumber] || []).push(item);
  const days = Object.keys(byDay).sort((a, b) => a - b).map(d => {
    const items = byDay[d];
    return {
      day: Number(d),
      date: new Date(new Date(t.startDate).getTime() + (Number(d) - 1) * 86400000),
      title: `Day ${d} in ${t.destinationName.split(',')[0].trim()}`,
      activities: items.map(i => ({
        time: SLOT_TIME[i.timeStr] || i.timeStr,
        title: i.title,
        description: i.description,
        type: TYPE_MAP[String(i.category || '').toLowerCase()] || 'sightseeing',
        cost: i.cost || 0,
        coordinates: (i.lat != null && i.lng != null) ? { lat: i.lat, lng: i.lng } : undefined
      })),
      estimatedCost: items.reduce((s, i) => s + (i.cost || 0), 0)
    };
  });
  await Itinerary.create({ trip: trip._id, destination: dest ? dest._id : undefined, generatedBy: 'manual', summary: `Itinerary imported from the AI TravelMate live preview (${days.length} days, ${t.itinerary.length} activities).`, days });

  // Expenses — paidBy/splitWith are member NAMES in the preview; the Expense
  // model settles on paidByName + splits[].name, exactly like routes/expenses.js.
  for (const e of t.expenses) {
    const splitNames = (e.splitWith && e.splitWith.length ? e.splitWith : t.members);
    const share = Math.round(e.amount / Math.max(1, splitNames.length));
    await Expense.create({
      trip: trip._id,
      title: e.title,
      amount: e.amount,
      category: CAT_MAP[String(e.category || '').toLowerCase()] || 'misc',
      paidBy: e.paidBy === 'You' ? user._id : undefined,
      paidByName: e.paidBy,
      date: new Date(e.dateStr),
      splitType: 'equal',
      splits: splitNames.map(name => ({ name, amount: share }))
    });
  }
  console.log(`IMPORTED "${t.title}" — ${days.length} days, ${t.itinerary.length} activities, ${t.expenses.length} expenses (trip ${trip._id}).`);
  return 'imported';
}

(async () => {
  await connectDB();
  const user = await findTargetUser();
  if (!user) { console.error('No users in the database — run `npm run seed` first, then re-run this script.'); process.exit(1); }
  for (const t of previewTrips) await importTrip(t, user);
  await mongoose.disconnect();
  console.log('Done.');
})().catch(async (e) => { console.error(e); try { await mongoose.disconnect(); } catch (_) {} process.exit(1); });
