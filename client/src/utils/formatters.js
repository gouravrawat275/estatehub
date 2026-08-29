export const formatINR = (value) => {
  if (value === undefined || value === null || value === '') return '';
  const num = Number(value);
  if (Number.isNaN(num)) return '';
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(num % 10000000 === 0 ? 0 : 2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(num % 100000 === 0 ? 0 : 2)} Lakh`;
  return `₹${num.toLocaleString('en-IN')}`;
};

export const formatPrice = (property) => {
  const base = formatINR(property.price);
  return property.listingType === 'For Rent' ? `${base}/month` : base;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatArea = (area, unit = 'sqft') => {
  const label = unit === 'sqft' ? 'sq.ft.' : unit === 'sqm' ? 'sq.m.' : unit;
  return `${Number(area).toLocaleString('en-IN')} ${label}`;
};

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';
