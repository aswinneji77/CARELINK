// Professional service provider: register, login, business profile, availability
const ServiceProvider = require('../models/ServiceProvider');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { register, login, getProfile, updateProfile } = require('../utils/authHelper');

const FIELDS = ['name', 'businessName', 'phone', 'serviceType', 'serviceArea', 'serviceRadiusKm', 'location'];

exports.register = register(ServiceProvider, 'provider', {
  required: ['name', 'businessName', 'phone', 'email', 'password', 'serviceType'],
  allowed: FIELDS, // 'verified' is NOT allowed here - only the admin can verify
  needsLocation: true,
});
exports.login = login(ServiceProvider, 'provider');
exports.getProfile = getProfile;
exports.updateProfile = updateProfile(ServiceProvider, FIELDS);

exports.setAvailability = asyncHandler(async (req, res) => {
  if (typeof req.body.availability !== 'boolean') throw httpError(400, 'availability must be true or false.');
  const user = await ServiceProvider.findByIdAndUpdate(req.account._id, { availability: req.body.availability }, { new: true }).select('-password');
  res.json({ user });
});
