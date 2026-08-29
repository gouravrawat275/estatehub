import api from './api';

export const inquiryService = {
  list: () => api.get('/inquiries').then((r) => r.data.data.inquiries),
  get: (id) => api.get(`/inquiries/${id}`).then((r) => r.data.data.inquiry),
  create: (payload) => api.post('/inquiries', payload).then((r) => r.data),
  updateStatus: (id, status) => api.put(`/inquiries/${id}`, { status }).then((r) => r.data),
};
