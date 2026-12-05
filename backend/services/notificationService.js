// In-app notifications (SMS / WhatsApp can be added here in future)
const Notification = require('../models/Notification');
const Family = require('../models/Family');

const notify = (role, id, message, requestId) =>
  Notification.create({ recipientRole: role, recipientId: id, message, requestId }).catch((e) => console.error('Notify failed:', e.message));

// Notify the elderly user AND every family member linked to them
const notifyFamilyAndElder = async (request, message) => {
  const families = await Family.find({ userId: request.userId }).select('_id');
  await Promise.all([
    notify('elderly', request.userId, message, request._id),
    ...families.map((f) => notify('family', f._id, message, request._id)),
  ]);
  return families.length;
};

module.exports = { notify, notifyFamilyAndElder };
