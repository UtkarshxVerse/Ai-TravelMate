const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, enum: ['stay', 'food', 'transport', 'activities', 'shopping', 'misc'], default: 'misc' },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  paidByName: String,
  date: { type: Date, default: Date.now },
  splitType: { type: String, enum: ['equal', 'custom', 'payer_only'], default: 'equal' },
  splits: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, name: String, amount: Number, share: Number }],
  notes: String
}, { timestamps: true });
module.exports = mongoose.model('Expense', schema);
