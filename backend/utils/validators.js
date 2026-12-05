// Checks that a location object has valid latitude and longitude numbers
exports.validLocation = (loc) => {
  if (!loc || loc.lat === undefined || loc.lat === null || loc.lat === '' ||
      loc.lng === undefined || loc.lng === null || loc.lng === '') return false;
  const lat = Number(loc.lat);
  const lng = Number(loc.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) &&
         lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

exports.toLocation = (loc) => ({ lat: Number(loc.lat), lng: Number(loc.lng) });
