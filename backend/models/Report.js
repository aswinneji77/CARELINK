// Complaint / report sent to the admin
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reporterRole: { type: String, required: true },
  reporterId: { type: mongoose.Schema.Types.ObjectId, required: true },
  reporterName: { type: String },
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assistance' },
  subject: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  status: { type: String, enum: ['OPEN', 'RESOLVED'], default: 'OPEN' },
  adminNote: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Report', reportSchema);
