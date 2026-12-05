// One axios instance for the whole app. Adds the JWT token automatically.
import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const baseURL = rawApiUrl ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`) : '';

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('carelink_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is invalid/expired, send the user to login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAuthCall = error.config && /\/(login|register)$/.test(error.config.url || '');
    if (error.response && error.response.status === 401 && !isAuthCall && localStorage.getItem('carelink_token')) {
      localStorage.removeItem('carelink_token');
      localStorage.removeItem('carelink_auth');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Friendly error text for the UI
export const errMsg = (e) =>
  (e.response && e.response.data && e.response.data.message) ||
  'Could not reach the server. Please check that the backend is running and try again.';

// API base path for each role
export const ROLE_API = { elderly: '/users', family: '/families', volunteer: '/volunteers', provider: '/providers', admin: '/admin' };

export default api;
