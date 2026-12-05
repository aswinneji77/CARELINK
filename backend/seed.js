// Demo data: run with  npm run seed   (WARNING: clears existing CARELINK data)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Family = require('./models/Family');
const Volunteer = require('./models/Volunteer');
const ServiceProvider = require('./models/ServiceProvider');
const Admin = require('./models/Admin');
const Category = require('./models/Category');
const Assistance = require('./models/Assistance');
const Tracking = require('./models/Tracking');
const Payment = require('./models/Payment');
const Notification = require('./models/Notification');
const Report = require('./models/Report');

const categories = [
  { name: 'Vehicle Breakdown', description: 'Car or bike stopped, will not start, or has engine trouble.', recommendedServices: ['Mechanic', 'Battery Service', 'Towing Service'], providerTypes: ['Mechanic', 'Towing Service', 'Battery Service'] },
  { name: 'Puncture / Tyre Problem', description: 'Flat or punctured tyre.', recommendedServices: ['Tyre Service', 'Mechanic'], providerTypes: ['Tyre Service', 'Mechanic'] },
  { name: 'Battery Problem', description: 'Dead battery or jump-start needed.', recommendedServices: ['Battery Service', 'Mechanic'], providerTypes: ['Battery Service', 'Mechanic'] },
  { name: 'Electrical Problem', description: 'Power failure, faulty switches, wiring problems at home.', recommendedServices: ['Electrician'], providerTypes: ['Electrician'] },
  { name: 'Plumbing Problem', description: 'Leaking pipes, taps, blocked drains.', recommendedServices: ['Plumber'], providerTypes: ['Plumber'] },
  { name: 'Home Assistance', description: 'Household help such as repairs, lifting, shopping.', recommendedServices: ['Volunteer helper', 'Technical Service'], providerTypes: ['Technical Service', 'Other'] },
  { name: 'Technical Assistance', description: 'Phone, laptop, TV, internet and other gadgets.', recommendedServices: ['Technical Service'], providerTypes: ['Technical Service'] },
  { name: 'General Assistance', description: 'Company, accompanying, or any basic help.', recommendedServices: ['Volunteer helper'], providerTypes: ['Other'] },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User, Family, Volunteer, ServiceProvider, Admin, Category, Assistance, Tracking, Payment, Notification, Report].map((M) => M.deleteMany({})));

  await Category.insertMany(categories);
  const hash = await bcrypt.hash('Test@123', 10);
  const adminHash = await bcrypt.hash('Admin@123', 10);

  await Admin.create({ name: 'CARELINK Admin', email: 'admin@carelink.com', password: adminHash });

  // Elderly user in Kochi
  const ravi = await User.create({
    name: 'Ravi Kumar', age: 68, gender: 'male', phone: '9876543210', email: 'ravi@carelink.com', password: hash,
    address: 'Edappally, Kochi', location: { lat: 9.9312, lng: 76.2673 },
  });
  await Family.create({ userId: ravi._id, name: 'Anil Kumar', relation: 'Son', phone: '9876500001', email: 'family@carelink.com', password: hash });

  // Volunteers
  const arun = await Volunteer.create({
    name: 'Arun', age: 27, phone: '9847000001', email: 'arun@carelink.com', password: hash, serviceArea: 'Edappally, Kochi',
    serviceRadiusKm: 8, availability: true, skills: ['General Assistance', 'Vehicle Breakdown', 'Puncture / Tyre Problem', 'Home Assistance'],
    location: { lat: 9.9400, lng: 76.2700 },
  });
  await Volunteer.create({
    name: 'Meera', age: 34, phone: '9847000002', email: 'meera@carelink.com', password: hash, serviceArea: 'Kakkanad, Kochi',
    serviceRadiusKm: 10, availability: false, skills: ['General Assistance', 'Technical Assistance'],
    location: { lat: 9.9700, lng: 76.3300 },
  });

  // Providers (ABC Auto Care ~1.8 km, Raj Motors ~3.2 km from Ravi)
  const abc = await ServiceProvider.create({
    name: 'Suresh', businessName: 'ABC Auto Care', phone: '9895000001', email: 'abc@carelink.com', password: hash, serviceType: 'Mechanic',
    serviceArea: 'Edappally, Kochi', serviceRadiusKm: 15, availability: true, verified: true, location: { lat: 9.9474, lng: 76.2673 },
  });
  await ServiceProvider.create({
    name: 'Raj', businessName: 'Raj Motors', phone: '9895000002', email: 'raj@carelink.com', password: hash, serviceType: 'Towing Service',
    serviceArea: 'Vyttila, Kochi', serviceRadiusKm: 20, availability: true, verified: true, location: { lat: 9.9600, lng: 76.2673 },
  });
  await ServiceProvider.create({
    name: 'Nisha', businessName: 'Spark Electricals', phone: '9895000003', email: 'spark@carelink.com', password: hash, serviceType: 'Electrician',
    serviceArea: 'Kochi', serviceRadiusKm: 15, availability: true, verified: true, location: { lat: 9.9250, lng: 76.2800 },
  });
  await ServiceProvider.create({
    name: 'Joseph', businessName: 'AquaFix Plumbing', phone: '9895000004', email: 'aquafix@carelink.com', password: hash, serviceType: 'Plumber',
    serviceArea: 'Kochi', serviceRadiusKm: 15, availability: true, verified: true, location: { lat: 9.9400, lng: 76.2500 },
  });
  await ServiceProvider.create({
    name: 'Biju', businessName: 'QuickFix Technicals', phone: '9895000005', email: 'quickfix@carelink.com', password: hash, serviceType: 'Technical Service',
    serviceArea: 'Kochi', serviceRadiusKm: 15, availability: true, verified: false, location: { lat: 9.9350, lng: 76.2600 }, // NOT verified - for the admin demo
  });

  // One completed example request (history)
  const done = await Assistance.create({
    userId: ravi._id, requestedBy: { role: 'elderly', user: ravi._id }, category: 'Vehicle Breakdown',
    description: "My car suddenly stopped and won't start.", location: { lat: 9.9312, lng: 76.2673, address: 'Edappally, Kochi' },
    aiCategory: 'Vehicle Breakdown', aiConfidence: 0.85, recommendedServices: ['Mechanic', 'Battery Service', 'Towing Service'],
    stage: 'VOLUNTEER', volunteerId: arun._id, status: 'COMPLETED', familyNotified: true,
  });
  await Tracking.insertMany(['PENDING', 'NOTIFIED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED'].map((status) => ({
    requestId: done._id, status, note: `Status: ${status}`, updatedBy: { role: 'system' },
  })));

  console.log('Seed complete. Logins (password Test@123 unless noted):');
  console.log(' admin@carelink.com / Admin@123 (admin)');
  console.log(' ravi@carelink.com (elderly) | family@carelink.com (family) | arun@carelink.com (volunteer)');
  console.log(' abc@carelink.com (provider, verified) | quickfix@carelink.com (provider, NOT verified)');
  await mongoose.disconnect();
};

run().catch((e) => { console.error(e); process.exit(1); });
