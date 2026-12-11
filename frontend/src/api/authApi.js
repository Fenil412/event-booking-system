import axiosInstance, { clearMemoryCsrfToken, setMemoryCsrfToken } from './axiosInstance.js';

export const authApi = {
  async getCsrfToken() {
    const res = await axiosInstance.get('/api/auth/csrf-token');
    const token = res.data?.data?.csrfToken;
    if (token) setMemoryCsrfToken(token);
    return token;
  },

  async register(payload) {
    const res = await axiosInstance.post('/api/auth/register', payload);
    return res.data.data;
  },

  async login(payload) {
    const res = await axiosInstance.post('/api/auth/login', payload);
    return res.data.data;
  },

  async refresh() {
    const res = await axiosInstance.post('/api/auth/refresh');
    return res.data.data;
  },

  async logout() {
    const res = await axiosInstance.post('/api/auth/logout');
    clearMemoryCsrfToken();
    return res.data;
  },

  async me() {
    const res = await axiosInstance.get('/api/auth/me');
    return res.data.data;
  },
};
