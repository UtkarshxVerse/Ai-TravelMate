const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
  customDestination: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['owner', 'editor', 'viewer'], default: 'viewer' },
    name: String, email: String
  }],
  startDate: Date, endDate: Date,
  budget: { type: Number, default: 50000 },
  travelers: { type: Number, default: 2 },
  interests: [String],
  pace: { type: String, enum: ['relaxed', 'moderate', 'packed'], default: 'moderate' },
  status: { type: String, enum: ['planning', 'ongoing', 'completed'], default: 'planning' },
  comments: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, name: String, text: String, createdAt: { type: Date, default: Date.now } }],
  votes: [{ activityId: String, activityTitle: String, user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, vote: { type: Number, enum: [1, -1] } }],
  isPublic: { type: Boolean, default: false }
}, { timestamps: true });
module.exports = mongoose.model('Trip', schema);
