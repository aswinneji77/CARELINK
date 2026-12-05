// Payment record (mock flow - no real gateway). "Help first, pay after service".
// NOT_DUE -> DUE (after service completed) -> PAID
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assistance', required: true },
  payer: { type: String, enum: ['elderly', 'family', 'sponsor'], default: 'elderly' },
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceProvider', required: true },
  amount: { type: Number, required: true, min: 0 },
  paymentStatus: { type: String, enum: ['NOT_DUE', 'DUE', 'PAID', 'FAILED'], default: 'NOT_DUE' },
  paymentMethod: { type: String },
  transactionId: { type: String },
  paidAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Payment', paymentSchema);
