// Shared register / login / profile logic for all 5 roles.
// Each controller just calls these with its own Model and field list,
// so we don't repeat the same code five times.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const httpError = require('./httpError');
const { validLocation, toLocation } = require('./validators');

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Never send the password hash back to the client
const safeAccount = (account) => {
  const obj = account.toObject();
  delete obj.password;
  return obj;
};

// Validation shared by register + profile update
const checkCommonFields = (body) => {
  if (body.age !== undefined && body.age !== '' && !(Number(body.age) >= 1 && Number(body.age) <= 120)) {
    throw httpError(400, 'Please enter a valid age (1-120).');
  }
  if (body.phone && !/^[0-9+\-\s]{7,15}$/.test(String(body.phone))) {
    throw httpError(400, 'Please enter a valid phone number.');
  }
  if (body.location && !validLocation(body.location)) {
    throw httpError(400, 'Invalid location. Latitude must be between -90 and 90, and longitude between -180 and 180.');
  }
};

const pickAllowed = (body, allowed) => {
  const data = {};
  allowed.forEach((field) => {
    if (body[field] !== undefined && body[field] !== '') data[field] = body[field];
  });
  if (data.location) data.location = toLocation(data.location);
  return data;
};

exports.register = (Model, role, { required, allowed, needsLocation = false }) =>
  asyncHandler(async (req, res) => {
    const body = req.body;
    for (const field of required) {
      if (body[field] === undefined || body[field] === null || String(body[field]).trim() === '') {
        throw httpError(400, `${field} is required.`);
      }
    }
    if (!/^\S+@\S+\.\S+$/.test(body.email)) throw httpError(400, 'Please enter a valid email address.');
    if (String(body.password).length < 6) throw httpError(400, 'Password must be at least 6 characters.');
    if (needsLocation && !validLocation(body.location)) {
      throw httpError(400, 'Please save your location (latitude and longitude) so we can match nearby help.');
    }
    checkCommonFields(body);

    const email = body.email.toLowerCase().trim();
    if (await Model.findOne({ email })) {
      throw httpError(409, 'An account with this email already exists. Please login instead.');
    }

    const data = pickAllowed(body, allowed);
    data.email = email;
    data.password = await bcrypt.hash(String(body.password), 10); // hashed, never stored as plain text
    const account = await Model.create(data);

    res.status(201).json({ token: signToken(account._id, role), role, user: safeAccount(account) });
  });

exports.login = (Model, role) =>
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) throw httpError(400, 'Email and password are required.');

    const account = await Model.findOne({ email: String(email).toLowerCase().trim() });
    if (!account || !(await bcrypt.compare(String(password), account.password))) {
      throw httpError(401, 'Invalid email or password.');
    }
    if (account.isActive === false) {
      throw httpError(403, 'Your account has been deactivated. Please contact the admin.');
    }
    res.json({ token: signToken(account._id, role), role, user: safeAccount(account) });
  });

exports.getProfile = (req, res) => res.json({ user: req.account });

exports.updateProfile = (Model, allowed) =>
  asyncHandler(async (req, res) => {
    checkCommonFields(req.body);
    const data = pickAllowed(req.body, allowed);
    if (req.body.skills !== undefined) data.skills = req.body.skills; // skills may be an empty list
    const user = await Model.findByIdAndUpdate(req.account._id, { $set: data }, { new: true, runValidators: true })
      .select('-password');
    res.json({ user });
  });
