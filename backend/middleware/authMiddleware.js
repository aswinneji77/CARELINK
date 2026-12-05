// protect = user must be logged in (valid JWT). Sets req.account and req.role
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const User = require('../models/User');
const Family = require('../models/Family');
const Volunteer = require('../models/Volunteer');
const ServiceProvider = require('../models/ServiceProvider');
const Admin = require('../models/Admin');

const MODELS = { elderly: User, family: Family, volunteer: Volunteer, provider: ServiceProvider, admin: Admin };

exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) throw httpError(401, 'Please login to continue.');

  let decoded;
  try {
    decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
  } catch (err) {
    throw httpError(401, 'Your session is invalid or has expired. Please login again.');
  }

  const Model = MODELS[decoded.role];
  const account = Model ? await Model.findById(decoded.id).select('-password') : null;
  if (!account) throw httpError(401, 'Account not found. Please login again.');
  if (account.isActive === false) throw httpError(403, 'Your account has been deactivated.');

  req.account = account;
  req.role = decoded.role;
  next();
});
