import api from './api';

export const buildPropertyFormData = (data, images = [], existingImages = null) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (key === 'amenities') {
      formData.append('amenities', JSON.stringify(value || []));
    } else if (value !== undefined && value !== null && value !== '') {
      formData.append(key, value);
    }
  });
  images.forEach((file) => formData.append('images', file));
  if (existingImages) formData.append('existingImages', JSON.stringify(existingImages));
  return formData;
};

export const propertyService = {
  list: (params) => api.get('/properties', { params }).then((r) => r.data.data),
  get: (id) => api.get(`/properties/${id}`).then((r) => r.data.data),
  create: (formData) =>
    api.post('/properties', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  update: (id, formData) =>
    api.put(`/properties/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  remove: (id) => api.delete(`/properties/${id}`).then((r) => r.data),
};
