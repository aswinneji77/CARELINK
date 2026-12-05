// Form field definitions used by Register + Profile pages
export const PROVIDER_TYPES = ['Mechanic', 'Electrician', 'Plumber', 'Towing Service', 'Battery Service', 'Tyre Service', 'Technical Service', 'Other'];

export const ROLE_LABELS = { elderly: 'Elderly User', family: 'Family Member', volunteer: 'Volunteer', provider: 'Service Provider', admin: 'Admin' };

export const FIELDS = {
  elderly: [
    { name: 'name', label: 'Full name', required: true },
    { name: 'age', label: 'Age', type: 'number', required: true },
    { name: 'phone', label: 'Phone number', type: 'tel', required: true },
    { name: 'gender', label: 'Gender', type: 'select', options: ['male', 'female', 'other'] },
    { name: 'address', label: 'Home address', required: true },
  ],
  family: [
    { name: 'name', label: 'Full name', required: true },
    { name: 'relation', label: 'Relation to the elderly person (e.g. Son)' },
    { name: 'phone', label: 'Phone number', type: 'tel', required: true },
  ],
  volunteer: [
    { name: 'name', label: 'Full name', required: true },
    { name: 'age', label: 'Age', type: 'number' },
    { name: 'phone', label: 'Phone number', type: 'tel', required: true },
    { name: 'serviceArea', label: 'Service area (e.g. Edappally, Kochi)', required: true },
    { name: 'serviceRadiusKm', label: 'How far can you travel? (km)', type: 'number' },
  ],
  provider: [
    { name: 'name', label: 'Owner / contact name', required: true },
    { name: 'businessName', label: 'Business name', required: true },
    { name: 'phone', label: 'Phone number', type: 'tel', required: true },
    { name: 'serviceType', label: 'Service type', type: 'select', options: PROVIDER_TYPES, required: true },
    { name: 'serviceArea', label: 'Service area (e.g. Vyttila, Kochi)' },
    { name: 'serviceRadiusKm', label: 'Service radius (km)', type: 'number' },
  ],
};

export const HAS_LOCATION = { elderly: true, volunteer: true, provider: true, family: false };

export const STATUS_LABELS = {
  PENDING: 'Pending', NOTIFIED: 'Helper notified', ACCEPTED: 'Accepted',
  ON_THE_WAY: 'On the way', IN_PROGRESS: 'In progress', COMPLETED: 'Completed',
};
