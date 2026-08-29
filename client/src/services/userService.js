import api from './api';

export const userService = {
  profile: () => api.get('/users/profile').then((r) => r.data.data.user),
  updateProfile: (payload) => api.put('/users/profile', payload).then((r) => r.data),
  updateAvatar: (file) => {
    const fd = new FormData();
    fd.append('avatar', file);
    return api.put('/users/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
  },
};
