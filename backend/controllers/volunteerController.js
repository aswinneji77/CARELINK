// Volunteer: register, login, profile, availability
const Volunteer = require('../models/Volunteer');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { register, login, getProfile, updateProfile } = require('../utils/authHelper');

const FIELDS = ['name', 'age', 'phone', 'serviceArea', 'serviceRadiusKm', 'skills', 'location', 'availability'];

exports.register = register(Volunteer, 'volunteer', {
  required: ['name', 'phone', 'email', 'password', 'serviceArea'],
  allowed: FIELDS,
  needsLocation: true,
});
exports.login = login(Volunteer, 'volunteer');
exports.getProfile = getProfile;
exports.updateProfile = updateProfile(Volunteer, FIELDS.filter((f) => f !== 'availability'));

exports.setAvailability = asyncHandler(async (req, res) => {
  if (typeof req.body.availability !== 'boolean') throw httpError(400, 'availability must be true or false.');
  const user = await Volunteer.findByIdAndUpdate(req.account._id, { availability: req.body.availability }, { new: true }).select('-password');
  res.json({ user });
});
