// One row per status change - gives the request its history
const mongoose = require('mongoose');

const trackingSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assistance', required: true },
  status: { type: String, required: true },
  note: { type: String },
  updatedBy: { role: String, user: mongoose.Schema.Types.ObjectId },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Tracking', trackingSchema);
