import api from './api';

export const inboxService = {
  getAll: async (tenantId, params = {}) => {
    const response = await api.get(`/tenants/${tenantId}/inbox`, { params });
    return response.data;
  },

  markRead: async (tenantId, itemId, read = true) => {
    const response = await api.patch(`/tenants/${tenantId}/inbox/${itemId}/read`, { read });
    return response.data;
  },

  assign: async (tenantId, itemId, userId) => {
    const response = await api.patch(`/tenants/${tenantId}/inbox/${itemId}/assign`, { userId });
    return response.data;
  },

  seed: async (tenantId, payload = {}) => {
    // placeholder helper to create sample inbox items
    const response = await api.post(`/tenants/${tenantId}/inbox/seed`, payload);
    return response.data;
  },
};

