const KEY = 'estatehub-recently-viewed';
const MAX = 8;

export const addRecentlyViewed = (propertyId) => {
  try {
    const current = JSON.parse(localStorage.getItem(KEY) || '[]');
    const next = [propertyId, ...current.filter((id) => id !== propertyId)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Recently-viewed tracking is a nice-to-have; fail silently if storage is unavailable
  }
};

export const getRecentlyViewed = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
};
