const mongoose = require('mongoose');
const act = new mongoose.Schema({
  time: String, title: String, description: String,
  type: { type: String, enum: ['sightseeing', 'food', 'adventure', 'relaxation', 'culture', 'shopping', 'transport', 'stay', 'indoor', 'outdoor'], default: 'sightseeing' },
  cost: { type: Number, default: 0 }, duration: String,
  coordinates: { lat: Number, lng: Number },
  weatherDependent: { type: Boolean, default: false }
});
const day = new mongoose.Schema({
  day: Number, date: Date, title: String,
  weather: { condition: String, tempC: Number, note: String },
  activities: [act], estimatedCost: { type: Number, default: 0 }
});
const schema = new mongoose.Schema({
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
  generatedBy: { type: String, enum: ['openai', 'fallback', 'manual'], default: 'fallback' },
  prompt: String, summary: String,
  budgetBreakdown: { total: Number, perDay: Number, stay: Number, food: Number, transport: Number, activities: Number, misc: Number },
  days: [day], tips: [String]
}, { timestamps: true });
module.exports = mongoose.model('Itinerary', schema);
