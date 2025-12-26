import api from './api';

export const agentService = {
  // Get all agents for current tenant
  getAll: async (tenantId) => {
    const response = await api.get(`/tenants/${tenantId}/users`);
    return response.data;
  },

  // Create new agent
  create: async (tenantId, agentData) => {
    const response = await api.post(`/tenants/${tenantId}/users`, agentData);
    return response.data;
  },

  // Update agent role
  updateRole: async (tenantId, userId, roleId) => {
    const response = await api.put(`/tenants/${tenantId}/users/${userId}/role`, { roleId });
    return response.data;
  },

  // Remove agent from tenant
  remove: async (tenantId, userId) => {
    const response = await api.delete(`/tenants/${tenantId}/users/${userId}`);
    return response.data;
  },
};


