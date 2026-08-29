import api from './api';

export const adminService = {
  dashboard: () => api.get('/admin/dashboard').then((r) => r.data.data),
  users: (params) => api.get('/admin/users', { params }).then((r) => r.data.data),
  blockUser: (id) => api.put(`/admin/users/${id}/block`).then((r) => r.data),
  unblockUser: (id) => api.put(`/admin/users/${id}/unblock`).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  properties: (params) => api.get('/admin/properties', { params }).then((r) => r.data.data),
  approveProperty: (id) => api.put(`/admin/properties/${id}/approve`).then((r) => r.data),
  rejectProperty: (id) => api.put(`/admin/properties/${id}/reject`).then((r) => r.data),
  patchProperty: (id, payload) => api.put(`/admin/properties/${id}`, payload).then((r) => r.data),
  deleteProperty: (id) => api.delete(`/admin/properties/${id}`).then((r) => r.data),
};
