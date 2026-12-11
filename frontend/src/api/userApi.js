import axiosInstance from './axiosInstance.js';

export const userApi = {
  async getProfile() {
    const res = await axiosInstance.get('/api/users/me');
    return res.data.data;
  },

  async updateProfile(payload) {
    const res = await axiosInstance.put('/api/users/me', payload);
    return res.data.data;
  },
};
