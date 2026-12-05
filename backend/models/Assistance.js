// An assistance request
const mongoose = require('mongoose');
const { STATUS_ORDER } = require('../utils/constants');

const ObjectId = mongoose.Schema.Types.ObjectId;

const assistanceSchema = new mongoose.Schema({
  userId: { type: ObjectId, ref: 'User', required: true },            // the elderly person who needs help
  requestedBy: { role: { type: String, enum: ['elderly', 'family'] }, user: { type: ObjectId } },
  category: { type: String, required: true },                         // final category used for matching
  description: { type: String, required: true, trim: true },
  location: { lat: Number, lng: Number, address: String },
  aiCategory: { type: String },                                       // what the AI suggested
  aiConfidence: { type: Number },
  recommendedServices: [{ type: String }],
  medicalWarning: { type: Boolean, default: false },
  stage: { type: String, enum: ['NONE', 'VOLUNTEER', 'PROVIDER'], default: 'NONE' }, // who is currently being asked
  volunteerId: { type: ObjectId, ref: 'Volunteer', default: null },
  serviceProviderId: { type: ObjectId, ref: 'ServiceProvider', default: null },
  notifiedVolunteers: [{ type: ObjectId, ref: 'Volunteer' }],
  notifiedProviders: [{ type: ObjectId, ref: 'ServiceProvider' }],
  rejectedBy: [{ type: ObjectId }],
  estimatedCost: { type: Number },
  familyNotified: { type: Boolean, default: false },
  status: { type: String, enum: STATUS_ORDER, default: 'PENDING' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Assistance', assistanceSchema);
