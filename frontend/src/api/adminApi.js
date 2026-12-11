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

export const adminApi = {
  async getHealth(signal) {
    const res = await axiosInstance.get('/api/health', { signal });
    return res.data.data;
  },

  async getDashboardStats(signal) {
    const res = await axiosInstance.get('/api/admin/dashboard/stats', { signal });
    return res.data.data;
  },

  async getRevenue(params = {}, signal) {
    const res = await axiosInstance.get('/api/admin/dashboard/revenue', {
      params: cleanParams(params),
      signal,
    });
    return res.data.data;
  },

  async getDashboardEvents(params = {}, signal) {
    const res = await axiosInstance.get('/api/admin/dashboard/events', {
      params: cleanParams(params),
      signal,
    });
    return res.data.data;
  },

  async listUsers(params = {}, signal) {
    const res = await axiosInstance.get('/api/admin/users', {
      params: cleanParams(params),
      signal,
    });
    return res.data.data;
  },

  async getUserById(id, signal) {
    const res = await axiosInstance.get(`/api/admin/users/${id}`, { signal });
    return res.data.data;
  },

  async createUser(payload) {
    const res = await axiosInstance.post('/api/admin/users', payload);
    return res.data.data;
  },

  async updateUserStatus(id, isActive) {
    const res = await axiosInstance.patch(`/api/admin/users/${id}/status`, {
      isActive,
    });
    return res.data.data;
  },

  async updateUserRole(id, role) {
    const res = await axiosInstance.patch(`/api/admin/users/${id}/role`, { role });
    return res.data.data;
  },

  async getAuditLogs(params = {}, signal) {
    const res = await axiosInstance.get('/api/admin/audit-logs', {
      params: cleanParams(params),
      signal,
    });
    return res.data.data;
  },
};
