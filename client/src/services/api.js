import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Guest API calls
export const guestAPI = {
  getAll: (params) => api.get('/guests', { params }),
  getById: (id) => api.get(`/guests/${id}`),
  create: (data) => api.post('/guests', data),
  update: (id, data) => api.put(`/guests/${id}`, data),
  delete: (id) => api.delete(`/guests/${id}`),
  getStats: () => api.get('/guests/stats/overview'),
};

// Room API calls
export const roomAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getById: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
  updateStatus: (id, data) => api.patch(`/rooms/${id}/status`, data),
  checkAvailability: (params) => api.get('/rooms/availability/check', { params }),
  getStats: () => api.get('/rooms/stats/overview'),
};

// Booking API calls
export const bookingAPI = {
  getAll: (params) => api.get('/bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  delete: (id) => api.delete(`/bookings/${id}`),
  cancel: (id, data) => api.patch(`/bookings/${id}/cancel`, data),
  checkIn: (id, data) => api.patch(`/bookings/${id}/checkin`, data),
  checkOut: (id, data) => api.patch(`/bookings/${id}/checkout`, data),
  getStats: () => api.get('/bookings/stats/overview'),
};

// Check-in API calls
export const checkInAPI = {
  getToday: () => api.get('/checkins/today'),
  getDateRange: (params) => api.get('/checkins/date-range', { params }),
  getOccupancy: () => api.get('/checkins/occupancy'),
  getStats: () => api.get('/checkins/stats'),
  getPending: () => api.get('/checkins/pending'),
  getPendingCheckouts: () => api.get('/checkins/pending-checkouts'),
  quickCheckIn: (data) => api.post('/checkins/quick-checkin', data),
  quickCheckOut: (data) => api.post('/checkins/quick-checkout', data),
};

export default api; 