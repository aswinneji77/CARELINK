// LOCATION MATCHING - finds WHO can help.
// Considers: category/service, availability, service area (radius) and distance.
const Volunteer = require('../models/Volunteer');
const ServiceProvider = require('../models/ServiceProvider');
const Category = require('../models/Category');

const toRad = (deg) => (deg * Math.PI) / 180;

// Haversine formula: distance in km between two lat/lng points
const distanceKm = (a, b) => {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const hasLocation = (loc) => loc && typeof loc.lat === 'number' && typeof loc.lng === 'number';
const round1 = (n) => Math.round(n * 10) / 10;

// Available volunteers who have the skill, are within their service radius. Nearest first.
const findVolunteers = async (category, location, excludeIds = []) => {
  const list = await Volunteer.find({
    availability: true, isActive: true, skills: category, _id: { $nin: excludeIds },
  }).select('-password');

  return list
    .filter((v) => hasLocation(v.location))
    .map((v) => ({ v, d: distanceKm(location, v.location) }))
    .filter(({ v, d }) => d <= (v.serviceRadiusKm || 10))
    .sort((a, b) => a.d - b.d)
    .slice(0, 10)
    .map(({ v, d }) => ({
      id: v._id, type: 'volunteer', name: v.name, phone: v.phone,
      serviceArea: v.serviceArea, service: 'Volunteer assistance',
      distanceKm: round1(d), available: true,
    }));
};

// Available + VERIFIED providers whose service type can handle this category. Nearest first.
const findProviders = async (category, location, excludeIds = []) => {
  const cat = await Category.findOne({ name: category });
  const types = cat ? cat.providerTypes : [];
  if (types.length === 0) return [];

  const list = await ServiceProvider.find({
    availability: true, isActive: true, verified: true,
    serviceType: { $in: types }, _id: { $nin: excludeIds },
  }).select('-password');

  return list
    .filter((p) => hasLocation(p.location))
    .map((p) => ({ p, d: distanceKm(location, p.location) }))
    .filter(({ p, d }) => d <= (p.serviceRadiusKm || 15))
    .sort((a, b) => a.d - b.d)
    .slice(0, 10)
    .map(({ p, d }) => ({
      id: p._id, type: 'provider', name: p.businessName, phone: p.phone,
      serviceArea: p.serviceArea, service: p.serviceType,
      distanceKm: round1(d), available: true,
    }));
};

module.exports = { distanceKm, hasLocation, findVolunteers, findProviders };
