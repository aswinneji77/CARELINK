// Volunteer - gives basic human assistance (not professional technical work)
const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, min: 1, max: 120 },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  serviceArea: { type: String, trim: true },          // e.g. "Edappally, Kochi"
  serviceRadiusKm: { type: Number, default: 10 },     // how far the volunteer is willing to travel
  availability: { type: Boolean, default: true },
  skills: [{ type: String }],                         // assistance category names
  location: { lat: { type: Number, min: -90, max: 90 }, lng: { type: Number, min: -180, max: 180 } },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Volunteer', volunteerSchema);
