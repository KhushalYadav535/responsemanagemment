import api from './api';

export const postService = {
  getAll: async (tenantId, params = {}) => {
    const response = await api.get(`/tenants/${tenantId}/posts`, { params });
    return response.data;
  },
  seed: async (tenantId, payload = {}) => {
    // placeholder to create demo posts
    const response = await api.post(`/tenants/${tenantId}/posts/seed`, payload);
    return response.data;
  },
};

