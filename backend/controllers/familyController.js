// Family member: register, login, connect to an elderly user, view elder profile
const Family = require('../models/Family');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { register, login, getProfile, updateProfile } = require('../utils/authHelper');

const FIELDS = ['name', 'relation', 'phone'];

const baseRegister = register(Family, 'family', {
  required: ['name', 'phone', 'email', 'password'],
  allowed: [...FIELDS, 'userId'],
});

// While registering, a family member may type the elderly person's email to connect right away
exports.register = asyncHandler(async (req, res, next) => {
  if (req.body.elderlyEmail) {
    const elder = await User.findOne({ email: String(req.body.elderlyEmail).toLowerCase().trim() });
    if (!elder) throw httpError(404, 'No elderly account found with that email. Check the email or connect later.');
    req.body.userId = elder._id;
  }
  return baseRegister(req, res, next);
});
exports.login = login(Family, 'family');
exports.getProfile = getProfile;
exports.updateProfile = updateProfile(Family, FIELDS);

// Connect (or change) the elderly person by email
exports.connectElder = asyncHandler(async (req, res) => {
  const { elderlyEmail } = req.body;
  if (!elderlyEmail) throw httpError(400, 'Please enter the elderly person\'s registered email.');
  const elder = await User.findOne({ email: String(elderlyEmail).toLowerCase().trim() }).select('-password');
  if (!elder) throw httpError(404, 'No elderly account found with that email.');
  await Family.findByIdAndUpdate(req.account._id, { userId: elder._id });
  res.json({ message: 'Connected successfully.', elder });
});

// Profile of the connected elderly person
exports.getElder = asyncHandler(async (req, res) => {
  if (!req.account.userId) return res.json({ elder: null });
  const elder = await User.findById(req.account.userId).select('-password');
  res.json({ elder });
});
