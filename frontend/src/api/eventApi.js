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

function toEventRequestPayload(payload = {}) {
  const { imageFile, removeImage, ...fields } = payload;
  if (!(imageFile instanceof File)) {
    return {
      body: {
        ...fields,
        ...(removeImage ? { removeImage: true } : {}),
      },
      headers: undefined,
    };
  }

  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, String(value));
    }
  }
  formData.append('image', imageFile);

  return {
    body: formData,
    headers: { 'Content-Type': undefined },
  };
}

export const eventApi = {
  async list(params = {}, signal) {
    const res = await axiosInstance.get('/api/events', {
      params: cleanParams(params),
      signal,
    });
    return res.data.data;
  },

  async search(params = {}, signal) {
    const res = await axiosInstance.get('/api/events/search', {
      params: cleanParams(params),
      signal,
    });
    return res.data.data;
  },

  async getById(id, signal) {
    const res = await axiosInstance.get(`/api/events/${id}`, { signal });
    return res.data.data;
  },

  async create(payload) {
    const { body, headers } = toEventRequestPayload(payload);
    const res = await axiosInstance.post('/api/events', body, headers ? { headers } : undefined);
    return res.data.data;
  },

  async update(id, payload) {
    const { body, headers } = toEventRequestPayload(payload);
    const res = await axiosInstance.put(`/api/events/${id}`, body, headers ? { headers } : undefined);
    return res.data.data;
  },

  async remove(id) {
    const res = await axiosInstance.delete(`/api/events/${id}`);
    return res.data;
  },

  async addSeats(id, seats) {
    const res = await axiosInstance.post(`/api/events/${id}/add-seats`, { seats });
    return res.data.data;
  },
};
