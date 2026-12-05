// Admin: dashboard stats, manage accounts, verify providers, categories, requests, payments, reports
const User = require('../models/User');
const Family = require('../models/Family');
const Volunteer = require('../models/Volunteer');
const ServiceProvider = require('../models/ServiceProvider');
const Assistance = require('../models/Assistance');
const Payment = require('../models/Payment');
const Category = require('../models/Category');
const Report = require('../models/Report');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { login } = require('../utils/authHelper');
const Admin = require('../models/Admin');

const ACCOUNT_MODELS = { users: User, families: Family, volunteers: Volunteer, providers: ServiceProvider };

exports.login = login(Admin, 'admin');

exports.getStats = asyncHandler(async (req, res) => {
  const [users, families, volunteers, providers, requests, openReports] = await Promise.all([
    User.countDocuments(), Family.countDocuments(), Volunteer.countDocuments(), ServiceProvider.countDocuments(),
    Assistance.countDocuments(), Report.countDocuments({ status: 'OPEN' }),
  ]);
  const unverifiedProviders = await ServiceProvider.countDocuments({ verified: false });
  const byStatus = await Assistance.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const byCategory = await Assistance.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
  const paid = await Payment.aggregate([{ $match: { paymentStatus: 'PAID' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
  res.json({
    counts: { users, families, volunteers, providers, requests, openReports, unverifiedProviders },
    byStatus, byCategory, totalPaid: paid[0] ? paid[0].total : 0,
  });
});

// type = users | families | volunteers | providers
exports.listAccounts = asyncHandler(async (req, res) => {
  const Model = ACCOUNT_MODELS[req.params.type];
  if (!Model) throw httpError(400, 'Unknown account type.');
  const accounts = await Model.find().select('-password').sort({ createdAt: -1 });
  res.json({ accounts });
});

exports.toggleActive = asyncHandler(async (req, res) => {
  const Model = ACCOUNT_MODELS[req.params.type];
  if (!Model) throw httpError(400, 'Unknown account type.');
  const account = await Model.findById(req.params.id).select('-password');
  if (!account) throw httpError(404, 'Account not found.');
  account.isActive = !account.isActive;
  await account.save();
  res.json({ account });
});

exports.verifyProvider = asyncHandler(async (req, res) => {
  const provider = await ServiceProvider.findById(req.params.id).select('-password');
  if (!provider) throw httpError(404, 'Provider not found.');
  provider.verified = req.body.verified !== false;
  await provider.save();
  res.json({ account: provider });
});

// ----- categories -----
exports.listCategories = asyncHandler(async (req, res) => {
  res.json({ categories: await Category.find().sort({ name: 1 }) });
});

const splitList = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => s.trim()).filter(Boolean);

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name || !name.trim()) throw httpError(400, 'Category name is required.');
  const category = await Category.create({
    name: name.trim(), description,
    recommendedServices: splitList(req.body.recommendedServices),
    providerTypes: splitList(req.body.providerTypes),
  });
  res.status(201).json({ category });
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const data = {};
  ['name', 'description', 'isActive'].forEach((f) => { if (req.body[f] !== undefined) data[f] = req.body[f]; });
  if (req.body.recommendedServices !== undefined) data.recommendedServices = splitList(req.body.recommendedServices);
  if (req.body.providerTypes !== undefined) data.providerTypes = splitList(req.body.providerTypes);
  const category = await Category.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!category) throw httpError(404, 'Category not found.');
  res.json({ category });
});

// ----- requests / payments / reports -----
exports.listRequests = asyncHandler(async (req, res) => {
  const query = req.query.status ? { status: req.query.status } : {};
  const requests = await Assistance.find(query)
    .populate('userId', 'name phone')
    .populate('volunteerId', 'name')
    .populate('serviceProviderId', 'businessName')
    .sort({ createdAt: -1 });
  res.json({ requests });
});

exports.listPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find()
    .populate('requestId', 'category')
    .populate('providerId', 'businessName')
    .sort({ createdAt: -1 });
  res.json({ payments });
});

exports.listReports = asyncHandler(async (req, res) => {
  res.json({ reports: await Report.find().sort({ createdAt: -1 }) });
});

exports.resolveReport = asyncHandler(async (req, res) => {
  const report = await Report.findByIdAndUpdate(
    req.params.id, { status: 'RESOLVED', adminNote: req.body.adminNote || '' }, { new: true });
  if (!report) throw httpError(404, 'Report not found.');
  res.json({ report });
});
