const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['destination', 'hotel'], required: true },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
  hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: String, text: { type: String, required: true },
  images: [String], helpful: { type: Number, default: 0 }, visitDate: Date
}, { timestamps: true });
module.exports = mongoose.model('Review', schema);
