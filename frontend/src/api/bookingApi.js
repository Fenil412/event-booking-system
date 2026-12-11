import axiosInstance from './axiosInstance.js';

function cleanParams(params = {}) {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export const bookingApi = {
  async book(eventId, tickets) {
    const res = await axiosInstance.post(`/api/events/${eventId}/book`, { tickets });
    return res.data.data;
  },

  async getMyBookings(params = {}, signal) {
    const res = await axiosInstance.get('/api/bookings/me', {
      params: cleanParams(params),
      signal,
    });
    return res.data.data;
  },

  async getById(id, signal) {
    const res = await axiosInstance.get(`/api/bookings/${id}`, { signal });
    return res.data.data;
  },

  async cancel(id) {
    const res = await axiosInstance.post(`/api/bookings/${id}/cancel`);
    return res.data.data;
  },

  async getAllAdmin(params = {}, signal) {
    const res = await axiosInstance.get('/api/admin/bookings', {
      params: cleanParams(params),
      signal,
    });
    return res.data.data;
  },
};
