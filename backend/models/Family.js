// Family member - linked to ONE elderly user through userId
const mongoose = require('mongoose');

const familySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // the elderly person
  name: { type: String, required: true, trim: true },
  relation: { type: String, trim: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Family', familySchema);
