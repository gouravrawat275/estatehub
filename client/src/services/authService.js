import api from './api';

export const authService = {
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }).then((r) => r.data),
};
