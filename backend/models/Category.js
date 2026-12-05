// Assistance category (managed by admin).
// recommendedServices = what we show to the user, providerTypes = which providers can handle it.
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, trim: true },
  recommendedServices: [{ type: String }],
  providerTypes: [{ type: String }],
  isActive: { type: Boolean, default: true },
});

module.exports = mongoose.model('Category', categorySchema);
