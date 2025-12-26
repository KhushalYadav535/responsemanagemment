import api from './api';

export const superAdminService = {
  // Tenant Management
  getAllTenants: async () => {
    const response = await api.get('/tenants');
    return response.data;
  },

  createTenant: async (tenantData) => {
    const response = await api.post('/tenants', tenantData);
    return response.data;
  },

  updateTenant: async (tenantId, tenantData) => {
    const response = await api.put(`/tenants/${tenantId}`, tenantData);
    return response.data;
  },

  deleteTenant: async (tenantId) => {
    const response = await api.delete(`/super-admin/tenants/${tenantId}`);
    return response.data;
  },

  // User Management
  getAllUsers: async (params = {}) => {
    const response = await api.get('/super-admin/users', { params });
    return response.data;
  },

  getTenantUsers: async (tenantId) => {
    const response = await api.get(`/super-admin/tenants/${tenantId}/users`);
    return response.data;
  },

  updateUser: async (userId, userData) => {
    const response = await api.put(`/super-admin/users/${userId}`, userData);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/super-admin/users/${userId}`);
    return response.data;
  },

  // Comments Management
  getAllComments: async (params = {}) => {
    const response = await api.get('/super-admin/comments', { params });
    return response.data;
  },

  getTenantComments: async (tenantId, params = {}) => {
    const response = await api.get(`/super-admin/tenants/${tenantId}/comments`, { params });
    return response.data;
  },

  // Leads Management
  getAllLeads: async (params = {}) => {
    const response = await api.get('/super-admin/leads', { params });
    return response.data;
  },

  getTenantLeads: async (tenantId, params = {}) => {
    const response = await api.get(`/super-admin/tenants/${tenantId}/leads`, { params });
    return response.data;
  },

  // Statistics
  getStats: async () => {
    const response = await api.get('/super-admin/stats');
    return response.data;
  },
};


