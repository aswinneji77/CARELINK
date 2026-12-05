// Elderly user: register, login, profile, view family members
const User = require('../models/User');
const Family = require('../models/Family');
const asyncHandler = require('../utils/asyncHandler');
const { register, login, getProfile, updateProfile } = require('../utils/authHelper');

const FIELDS = ['name', 'age', 'address', 'phone', 'gender', 'location'];

exports.register = register(User, 'elderly', {
  required: ['name', 'age', 'phone', 'email', 'password', 'address'],
  allowed: FIELDS,
});
exports.login = login(User, 'elderly');
exports.getProfile = getProfile;
exports.updateProfile = updateProfile(User, FIELDS);

// Family members connected to this elderly user
exports.getFamilyMembers = asyncHandler(async (req, res) => {
  const family = await Family.find({ userId: req.account._id }).select('-password');
  res.json({ family });
});
