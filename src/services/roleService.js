import api from './api';

export const roleService = {
  // Get all roles for tenant
  getAll: async (tenantId) => {
    const response = await api.get(`/tenants/${tenantId}/roles`);
    return response.data;
  },

  // Create new role
  create: async (tenantId, roleData) => {
    const response = await api.post(`/tenants/${tenantId}/roles`, roleData);
    return response.data;
  },

  // Update role
  update: async (tenantId, roleId, roleData) => {
    const response = await api.put(`/tenants/${tenantId}/roles/${roleId}`, roleData);
    return response.data;
  },

  // Delete role
  delete: async (tenantId, roleId) => {
    const response = await api.delete(`/tenants/${tenantId}/roles/${roleId}`);
    return response.data;
  },
};


