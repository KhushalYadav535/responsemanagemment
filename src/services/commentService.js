import api from './api';

export const commentService = {
  getAll: async (tenantId, params = {}, myComments = false) => {
    const queryParams = { ...params };
    if (myComments) {
      queryParams.myComments = 'true';
    }
    const response = await api.get(`/tenants/${tenantId}/comments`, { params: queryParams });
    return response.data;
  },

  getById: async (tenantId, commentId) => {
    const response = await api.get(`/tenants/${tenantId}/comments/${commentId}`);
    return response.data;
  },

  reply: async (tenantId, commentId, replyText, autoReply = false) => {
    const response = await api.post(`/tenants/${tenantId}/comments/${commentId}/reply`, {
      replyText,
      autoReply,
    });
    return response.data;
  },

  update: async (tenantId, commentId, updates) => {
    const response = await api.put(`/tenants/${tenantId}/comments/${commentId}`, updates);
    return response.data;
  },

  sync: async (tenantId, postId, platform) => {
    const response = await api.post(`/tenants/${tenantId}/comments/sync`, {
      postId,
      platform,
    });
    return response.data;
  },
};

