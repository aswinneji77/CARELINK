// MAIN WORKFLOW: create request -> AI classifies -> match helpers -> notify -> accept -> track -> complete -> pay
const Assistance = require('../models/Assistance');
const Tracking = require('../models/Tracking');
const Payment = require('../models/Payment');
const Category = require('../models/Category');
const Notification = require('../models/Notification');
const Report = require('../models/Report');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { validLocation } = require('../utils/validators');
const { STATUS_ORDER } = require('../utils/constants');
const { classifyProblem } = require('../services/aiService');
const matching = require('../services/matchingService');
const notify = require('../services/notificationService');

// ---------- small helpers ----------
const addTracking = (requestId, status, note, role = 'system', user = null) =>
  Tracking.create({ requestId, status, note, updatedBy: { role, user } });

// The elderly person this request is for (the elder themself, or the family member's linked elder)
const getElder = async (req) => {
  const elderId = req.role === 'elderly' ? req.account._id : req.account.userId;
  if (!elderId) throw httpError(400, 'Please connect to an elderly person first (see the Elder Profile page).');
  const elder = await User.findById(elderId).select('-password');
  if (!elder) throw httpError(404, 'Elderly account not found.');
  return elder;
};

// Use the location typed/detected by the user, otherwise the elder's saved location
const pickLocation = (candidate, elder) => {
  if (candidate && (candidate.lat !== undefined || candidate.lng !== undefined)) {
    if (!validLocation(candidate)) {
      throw httpError(400, 'Invalid location. Latitude must be between -90 and 90, and longitude between -180 and 180.');
    }
    return { lat: Number(candidate.lat), lng: Number(candidate.lng) };
  }
  if (!validLocation(elder.location)) {
    throw httpError(400, 'A location is required. Please save a location in the profile or use "Use my current location".');
  }
  return { lat: elder.location.lat, lng: elder.location.lng };
};

// Can this logged-in account see this request?
const hasAccess = (request, req) => {
  const id = req.account._id;
  switch (req.role) {
    case 'admin': return true;
    case 'elderly': return request.userId.equals(id);
    case 'family': return !!req.account.userId && request.userId.equals(req.account.userId);
    case 'volunteer': return (request.volunteerId && request.volunteerId.equals(id)) || request.notifiedVolunteers.some((x) => x.equals(id));
    case 'provider': return (request.serviceProviderId && request.serviceProviderId.equals(id)) || request.notifiedProviders.some((x) => x.equals(id));
    default: return false;
  }
};

const findRequestFor = async (req) => {
  const request = await Assistance.findById(req.params.id);
  if (!request) throw httpError(404, 'Request not found.');
  if (!hasAccess(request, req)) throw httpError(403, 'You do not have access to this request.');
  return request;
};

// ---------- matching + fallback ----------
// Step 1: ask nearby volunteers. If none -> notify family -> Step 2: ask professional providers.
const dispatchToProviders = async (request) => {
  const providers = await matching.findProviders(request.category, request.location, request.rejectedBy);

  if (providers.length === 0) {
    request.stage = 'NONE';
    request.notifiedProviders = [];
    await request.save();
    await addTracking(request._id, request.status, 'No suitable professional provider is available right now');
    await notify.notifyFamilyAndElder(request, 'No professional provider is available nearby right now. You can search again from the request page.');
    return { stage: 'NONE', matches: [] };
  }

  request.notifiedProviders = providers.map((p) => p.id);
  request.stage = 'PROVIDER';
  if (!request.volunteerId) request.status = 'NOTIFIED';
  await request.save();
  await addTracking(request._id, request.status, `${providers.length} professional provider(s) notified`);
  await Promise.all(providers.map((p) =>
    notify.notify('provider', p.id, `New ${request.category} request ${p.distanceKm} km from you`, request._id)));
  await notify.notifyFamilyAndElder(request, 'A professional service provider has been notified. Payment is only made after the service is completed.');
  return { stage: 'PROVIDER', matches: providers };
};

const dispatchRequest = async (request) => {
  const volunteers = await matching.findVolunteers(request.category, request.location, request.rejectedBy);

  if (volunteers.length > 0) {
    request.notifiedVolunteers = volunteers.map((v) => v.id);
    request.stage = 'VOLUNTEER';
    request.status = 'NOTIFIED';
    await request.save();
    await addTracking(request._id, 'NOTIFIED', `${volunteers.length} nearby volunteer(s) notified`);
    await Promise.all(volunteers.map((v) =>
      notify.notify('volunteer', v.id, `New ${request.category} request ${v.distanceKm} km from you`, request._id)));
    return { stage: 'VOLUNTEER', matches: volunteers };
  }

  // FALLBACK: no volunteer -> tell family -> search professional providers
  await addTracking(request._id, request.status, 'No suitable volunteer available - searching professional providers');
  await notify.notifyFamilyAndElder(request, 'No volunteer is available nearby. We are now searching for a professional service provider.');
  return dispatchToProviders(request);
};

const stageMessage = (result) => {
  if (result.stage === 'VOLUNTEER') return 'Nearby volunteers have been notified. You will be told as soon as someone accepts.';
  if (result.stage === 'PROVIDER') return 'No volunteer was available, so your family was informed and nearby professional providers have been notified.';
  return 'No volunteer or professional provider is available right now. Your family has been informed. You can search again from the request page.';
};

// ---------- categories (public) ----------
exports.listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.json({ categories });
});

// ---------- AI preview + nearby helpers (before submitting) ----------
exports.classifyPreview = asyncHandler(async (req, res) => {
  const { description } = req.body;
  if (!description || description.trim().length < 5) throw httpError(400, 'Please describe the problem (at least 5 characters).');

  const elder = await getElder(req);
  const ai = await classifyProblem(description);
  const catName = req.body.category || ai.category;
  const category = await Category.findOne({ name: catName });

  let volunteers = [];
  let providers = [];
  const hasLoc = req.body.location || validLocation(elder.location);
  if (hasLoc) {
    const location = pickLocation(req.body.location, elder);
    volunteers = await matching.findVolunteers(catName, location);
    providers = await matching.findProviders(catName, location);
  }
  res.json({ ai, recommendedServices: category ? category.recommendedServices : [], volunteers, providers });
});

exports.nearbyHelpers = asyncHandler(async (req, res) => {
  const elder = await getElder(req);
  const category = req.query.category || 'General Assistance';
  const location = pickLocation(
    req.query.lat ? { lat: req.query.lat, lng: req.query.lng } : null, elder);
  const volunteers = await matching.findVolunteers(category, location);
  const providers = await matching.findProviders(category, location);
  res.json({ category, volunteers, providers });
});

// ---------- create request (elderly OR family) ----------
exports.createAssistance = asyncHandler(async (req, res) => {
  const { description } = req.body;
  if (!description || description.trim().length < 5) throw httpError(400, 'Please describe the problem (at least 5 characters).');

  const elder = await getElder(req);
  const location = pickLocation(req.body.location, elder);

  // 1. AI decides WHAT help is needed (user may override the category)
  const ai = await classifyProblem(description);
  const category = await Category.findOne({ name: req.body.category || ai.category, isActive: true });
  if (!category) throw httpError(400, 'The selected category is not available.');

  // 2. Save the request
  const request = await Assistance.create({
    userId: elder._id,
    requestedBy: { role: req.role, user: req.account._id },
    category: category.name,
    description: description.trim(),
    location: { ...location, address: (req.body.location && req.body.location.address) || elder.address },
    aiCategory: ai.category,
    aiConfidence: ai.confidence,
    recommendedServices: category.recommendedServices,
    medicalWarning: ai.medicalWarning,
  });
  await addTracking(request._id, 'PENDING', `Request created by ${req.role}`, req.role, req.account._id);

  // 3. Notify the family (and the elder, if a family member created it)
  const familyCount = await notify.notifyFamilyAndElder(request, `New assistance request created: ${category.name}`);
  if (familyCount > 0) {
    request.familyNotified = true;
    await request.save();
  }

  // 4. WHO can help? location matching (+ fallback to providers)
  const result = await dispatchRequest(request);

  res.status(201).json({ request, ai, stage: result.stage, matches: result.matches, message: stageMessage(result) });
});

// ---------- lists ----------
exports.getMyRequests = asyncHandler(async (req, res) => {
  const filters = {
    elderly: { userId: req.account._id },
    family: { userId: req.account.userId },
    volunteer: { volunteerId: req.account._id },
    provider: { serviceProviderId: req.account._id },
  };
  const query = { ...filters[req.role] };
  if (req.role === 'family' && !req.account.userId) return res.json({ requests: [] });
  if (req.query.status) query.status = req.query.status;

  const requests = await Assistance.find(query)
    .populate('volunteerId', 'name phone')
    .populate('serviceProviderId', 'businessName phone')
    .populate('userId', 'name')
    .sort({ createdAt: -1 });
  res.json({ requests });
});

// Requests waiting for this volunteer/provider to accept or reject
exports.availableForHelper = asyncHandler(async (req, res) => {
  const id = req.account._id;
  const query = req.role === 'volunteer'
    ? { status: 'NOTIFIED', stage: 'VOLUNTEER', volunteerId: null, notifiedVolunteers: id }
    : { stage: 'PROVIDER', serviceProviderId: null, status: { $ne: 'COMPLETED' }, notifiedProviders: id };

  const list = await Assistance.find(query).populate('userId', 'name age').sort({ createdAt: -1 });
  const requests = list.map((r) => {
    const obj = r.toObject();
    obj.distanceKm = matching.hasLocation(req.account.location) && r.location
      ? Math.round(matching.distanceKm(req.account.location, r.location) * 10) / 10 : null;
    return obj;
  });
  res.json({ requests });
});

// ---------- one request ----------
exports.getRequest = asyncHandler(async (req, res) => {
  const request = await findRequestFor(req);
  const id = req.account._id;

  let isAssigned = false;
  let canRespond = false;
  if (req.role === 'volunteer') {
    isAssigned = !!(request.volunteerId && request.volunteerId.equals(id));
    canRespond = !request.volunteerId && request.status === 'NOTIFIED' && request.stage === 'VOLUNTEER' &&
      request.notifiedVolunteers.some((x) => x.equals(id));
  } else if (req.role === 'provider') {
    isAssigned = !!(request.serviceProviderId && request.serviceProviderId.equals(id));
    canRespond = !request.serviceProviderId && request.stage === 'PROVIDER' && request.status !== 'COMPLETED' &&
      request.notifiedProviders.some((x) => x.equals(id));
  }
  const isOwnerSide = ['elderly', 'family', 'admin'].includes(req.role);
  const canEscalate = (isOwnerSide && req.role !== 'admin' || (req.role === 'volunteer' && isAssigned)) &&
    !request.serviceProviderId && request.status !== 'COMPLETED' && request.notifiedProviders.length === 0 &&
    request.status !== 'PENDING';
  const canRetry = ['elderly', 'family'].includes(req.role) && request.status === 'PENDING';

  // Helpers only see the elder's phone/address after they accept
  const elderFields = (isOwnerSide || isAssigned) ? 'name age phone address' : 'name age';
  await request.populate([
    { path: 'userId', select: elderFields },
    { path: 'volunteerId', select: 'name phone serviceArea' },
    { path: 'serviceProviderId', select: 'businessName phone serviceType' },
  ]);

  const tracking = await Tracking.find({ requestId: request._id }).sort({ createdAt: 1 });
  const payment = await Payment.findOne({ requestId: request._id });
  res.json({ request, tracking, payment, access: { isAssigned, canRespond, canEscalate, canRetry } });
});

// ---------- accept / reject ----------
exports.acceptRequest = asyncHandler(async (req, res) => {
  const id = req.account._id;
  let filter;
  let update;
  let cost = 0;

  if (req.role === 'volunteer') {
    filter = { _id: req.params.id, status: 'NOTIFIED', stage: 'VOLUNTEER', volunteerId: null, notifiedVolunteers: id };
    update = { volunteerId: id, status: 'ACCEPTED' };
  } else {
    if (!req.account.verified) throw httpError(403, 'Your business must be verified by the admin before accepting requests.');
    cost = Number(req.body.estimatedCost);
    if (!cost || cost <= 0) throw httpError(400, 'Please confirm an estimated service cost before accepting.');
    filter = { _id: req.params.id, stage: 'PROVIDER', serviceProviderId: null, status: { $ne: 'COMPLETED' }, notifiedProviders: id };
    update = { serviceProviderId: id, estimatedCost: cost };
  }

  // One atomic update: if two helpers click at the same time, only one succeeds
  const request = await Assistance.findOneAndUpdate(filter, update, { new: true });
  if (!request) throw httpError(409, 'This request is no longer available. It may have been accepted by someone else.');

  let message;
  if (req.role === 'provider') {
    if (request.status === 'NOTIFIED') { request.status = 'ACCEPTED'; await request.save(); }
    await Payment.create({ requestId: request._id, payer: 'elderly', providerId: id, amount: cost, paymentStatus: 'NOT_DUE' });
    message = `${req.account.businessName} accepted your request. Estimated cost: Rs. ${cost}. Payment is made only after the service.`;
  } else {
    message = `${req.account.name} (volunteer) accepted your request and will help you.`;
  }
  await addTracking(request._id, request.status, message, req.role, id);
  await notify.notifyFamilyAndElder(request, message);
  res.json({ message: 'You accepted this request.', request });
});

exports.rejectRequest = asyncHandler(async (req, res) => {
  const id = req.account._id;
  const isVolunteer = req.role === 'volunteer';
  const listField = isVolunteer ? 'notifiedVolunteers' : 'notifiedProviders';
  const filter = { _id: req.params.id, [listField]: id, ...(isVolunteer ? { volunteerId: null } : { serviceProviderId: null }) };

  const request = await Assistance.findOneAndUpdate(filter, { $pull: { [listField]: id }, $addToSet: { rejectedBy: id } }, { new: true });
  if (!request) throw httpError(404, 'Request not found or already handled.');

  // If everyone declined, move to the next step of the fallback chain
  if (request[listField].length === 0) {
    if (isVolunteer) {
      await notify.notifyFamilyAndElder(request, 'No volunteer accepted the request. Searching for a professional provider.');
      await dispatchToProviders(request);
    } else {
      request.stage = 'NONE';
      if (!request.volunteerId) request.status = 'PENDING';
      await request.save();
      await notify.notifyFamilyAndElder(request, 'No provider accepted the request yet. You can search again from the request page.');
    }
  }
  res.json({ message: 'You declined this request.' });
});

// ---------- status updates by the assigned helper ----------
const STATUS_MESSAGES = {
  ON_THE_WAY: 'Your helper is on the way.',
  IN_PROGRESS: 'Assistance is now in progress.',
  COMPLETED: 'Assistance has been completed.',
};

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, note, finalAmount } = req.body;
  if (!STATUS_MESSAGES[status]) throw httpError(400, 'Invalid status.');

  const request = await Assistance.findById(req.params.id);
  if (!request) throw httpError(404, 'Request not found.');

  const id = req.account._id;
  const assigned = req.role === 'volunteer' ? request.volunteerId : request.serviceProviderId;
  if (!assigned || !assigned.equals(id)) throw httpError(403, 'You are not assigned to this request.');
  if (STATUS_ORDER.indexOf(status) <= STATUS_ORDER.indexOf(request.status)) {
    throw httpError(400, 'This request has already moved past that status.');
  }
  if (status === 'COMPLETED' && req.role === 'volunteer' && request.serviceProviderId) {
    throw httpError(403, 'The professional provider will mark the service as completed.');
  }

  request.status = status;
  if (status === 'COMPLETED') request.notifiedProviders = [];
  await request.save();
  await addTracking(request._id, status, note || STATUS_MESSAGES[status], req.role, id);

  let message = STATUS_MESSAGES[status];
  // HELP FIRST, PAY AFTER SERVICE: payment becomes due only after the provider completes
  if (status === 'COMPLETED' && req.role === 'provider') {
    const payment = await Payment.findOne({ requestId: request._id });
    if (payment) {
      if (Number(finalAmount) > 0) payment.amount = Number(finalAmount);
      payment.paymentStatus = 'DUE';
      await payment.save();
      message += ` Payment of Rs. ${payment.amount} is now due.`;
    }
  }
  await notify.notifyFamilyAndElder(request, message);
  res.json({ message: 'Status updated.', request });
});

// ---------- escalate to a professional / search again ----------
exports.escalate = asyncHandler(async (req, res) => {
  const request = await findRequestFor(req);
  if (req.role === 'volunteer' && !(request.volunteerId && request.volunteerId.equals(req.account._id))) {
    throw httpError(403, 'Only the assigned volunteer can request a professional.');
  }
  if (request.serviceProviderId) throw httpError(400, 'A professional provider is already assigned.');
  if (request.status === 'COMPLETED') throw httpError(400, 'This request is already completed.');
  if (request.notifiedProviders.length > 0) throw httpError(400, 'Professional providers have already been notified.');

  const result = await dispatchToProviders(request);
  res.json({ message: result.stage === 'PROVIDER' ? 'Professional providers have been notified.' : 'No professional provider is available right now.', ...result });
});

exports.retry = asyncHandler(async (req, res) => {
  const request = await findRequestFor(req);
  if (request.status !== 'PENDING') throw httpError(400, 'Only requests that are still waiting for a helper can be searched again.');
  request.rejectedBy = []; // give everyone a fresh chance
  await request.save();
  const result = await dispatchRequest(request);
  res.json({ message: stageMessage(result), ...result });
});

// ---------- payment (mock) ----------
exports.payRequest = asyncHandler(async (req, res) => {
  const request = await findRequestFor(req);
  const payment = await Payment.findOne({ requestId: request._id });
  if (!payment) throw httpError(404, 'No payment is needed for this request.');
  if (payment.paymentStatus === 'PAID') throw httpError(400, 'This payment is already completed.');
  if (payment.paymentStatus !== 'DUE') throw httpError(400, 'Payment is only due after the service is completed.');

  const payer = req.body.payer || req.role;
  const method = req.body.paymentMethod || 'cash';
  if (!['elderly', 'family', 'sponsor'].includes(payer)) throw httpError(400, 'Invalid payer.');
  if (!['cash', 'upi', 'card', 'sponsor_fund'].includes(method)) throw httpError(400, 'Invalid payment method.');

  // MOCK PAYMENT: no real gateway. A real gateway (Razorpay etc.) can be plugged in here later.
  payment.payer = payer;
  payment.paymentMethod = method;
  payment.paymentStatus = 'PAID';
  payment.transactionId = `MOCK-${Date.now()}`;
  payment.paidAt = new Date();
  await payment.save();

  await notify.notify('provider', payment.providerId, `Payment of Rs. ${payment.amount} received.`, request._id);
  await notify.notifyFamilyAndElder(request, `Payment of Rs. ${payment.amount} completed (${method}).`);
  res.json({ message: 'Payment recorded successfully.', payment });
});

exports.getPayments = asyncHandler(async (req, res) => {
  let query;
  if (req.role === 'provider') {
    query = { providerId: req.account._id };
  } else {
    const elderId = req.role === 'elderly' ? req.account._id : req.account.userId;
    const ids = elderId ? (await Assistance.find({ userId: elderId }).select('_id')).map((r) => r._id) : [];
    query = { requestId: { $in: ids } };
  }
  const payments = await Payment.find(query)
    .populate('requestId', 'category description status')
    .populate('providerId', 'businessName')
    .sort({ createdAt: -1 });
  res.json({ payments });
});

// ---------- notifications ----------
exports.getNotifications = asyncHandler(async (req, res) => {
  const filter = { recipientId: req.account._id, recipientRole: req.role };
  const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(50);
  const unread = await Notification.countDocuments({ ...filter, read: false });
  res.json({ notifications, unread });
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipientId: req.account._id, recipientRole: req.role, read: false }, { read: true });
  res.json({ message: 'All notifications marked as read.' });
});

exports.markRead = asyncHandler(async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, recipientId: req.account._id }, { read: true });
  res.json({ message: 'Marked as read.' });
});

// ---------- complaints / reports ----------
exports.createReport = asyncHandler(async (req, res) => {
  const { subject, message, requestId } = req.body;
  if (!subject || !message) throw httpError(400, 'Please enter a subject and a message.');
  await Report.create({
    reporterRole: req.role, reporterId: req.account._id, reporterName: req.account.name,
    requestId: requestId || undefined, subject, message,
  });
  res.status(201).json({ message: 'Your report has been sent to the admin.' });
});
