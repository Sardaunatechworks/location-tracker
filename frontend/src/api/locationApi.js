import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

export const getAllLocations = () => api.get('/location/all');
export const updateLocation = (payload) => api.post('/location/update', payload);

export default api;
