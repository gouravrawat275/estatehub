import api from './api';

export const favoriteService = {
  list: () => api.get('/favorites').then((r) => r.data.data.favorites),
  add: (propertyId) => api.post(`/favorites/${propertyId}`).then((r) => r.data),
  remove: (propertyId) => api.delete(`/favorites/${propertyId}`).then((r) => r.data),
};
