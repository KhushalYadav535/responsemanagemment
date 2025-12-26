import api from './api';

export const leadService = {
  getAll: async (tenantId, params = {}) => {
    const response = await api.get(`/tenants/${tenantId}/leads`, { params });
    return response.data;
  },

  getById: async (tenantId, leadId) => {
    const response = await api.get(`/tenants/${tenantId}/leads/${leadId}`);
    return response.data;
  },

  create: async (tenantId, leadData) => {
    const response = await api.post(`/tenants/${tenantId}/leads`, leadData);
    return response.data;
  },

  update: async (tenantId, leadId, updates) => {
    const response = await api.put(`/tenants/${tenantId}/leads/${leadId}`, updates);
    return response.data;
  },

  delete: async (tenantId, leadId) => {
    const response = await api.delete(`/tenants/${tenantId}/leads/${leadId}`);
    return response.data;
  },
};


