// Professional service provider (mechanic, electrician, plumber ...)
const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  businessName: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  serviceType: { type: String, required: true },      // e.g. Mechanic, Electrician
  serviceArea: { type: String, trim: true },
  serviceRadiusKm: { type: Number, default: 15 },
  availability: { type: Boolean, default: true },
  location: { lat: { type: Number, min: -90, max: 90 }, lng: { type: Number, min: -180, max: 180 } },
  verified: { type: Boolean, default: false },        // admin must verify
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ServiceProvider', providerSchema);
