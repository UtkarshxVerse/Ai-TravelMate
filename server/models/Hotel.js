const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', required: true },
  description: String,
  pricePerNight: { type: Number, required: true },
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  stars: { type: Number, default: 3 },
  amenities: [String],
  images: [String], // interactive gallery (see Destination model note)
  coordinates: { lat: Number, lng: Number },
  type: { type: String, enum: ['hotel', 'resort', 'hostel', 'homestay', 'villa', 'apartment'], default: 'hotel' }
}, { timestamps: true });
module.exports = mongoose.model('Hotel', schema);
