import api from './api';

export const tenantService = {
  getAll: async () => {
    const response = await api.get('/tenants');
    return response.data;
  },

  getById: async (tenantId) => {
    const response = await api.get(`/tenants/${tenantId}`);
    return response.data;
  },

  create: async (tenantData) => {
    const response = await api.post('/tenants', tenantData);
    return response.data;
  },

  update: async (tenantId, tenantData) => {
    const response = await api.put(`/tenants/${tenantId}`, tenantData);
    return response.data;
  },
};


