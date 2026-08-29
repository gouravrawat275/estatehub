import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PROPERTY_TYPES, CITIES } from '../../utils/constants';

export default function SearchBox() {
  const navigate = useNavigate();
  const [listingType, setListingType] = useState('For Sale');
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('listingType', listingType);
    if (city) params.set('city', city);
    if (propertyType) params.set('propertyType', propertyType);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (bedrooms) params.set('bedrooms', bedrooms);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch} className="card w-full max-w-3xl p-3 sm:p-4">
      <div className="mb-3 flex w-fit gap-1 rounded-full bg-stone/60 p-1 dark:bg-white/5">
        {['For Sale', 'For Rent'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setListingType(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              listingType === t ? 'bg-ink text-ivory dark:bg-ivory dark:text-ink' : 'text-ink-light hover:text-ink dark:hover:text-ivory'
            }`}
          >
            {t === 'For Sale' ? 'Buy' : 'Rent'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <select value={city} onChange={(e) => setCity(e.target.value)} className="input col-span-2 lg:col-span-2" aria-label="Location">
          <option value="">Any location</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="input" aria-label="Property type">
          <option value="">Any type</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Min price"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="input"
          aria-label="Minimum price"
          min="0"
        />
        <input
          type="number"
          placeholder="Max price"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="input"
          aria-label="Maximum price"
          min="0"
        />
        <select value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className="input" aria-label="Bedrooms">
          <option value="">Any beds</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}+ Beds
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn-primary mt-3 flex w-full items-center justify-center gap-2 sm:w-auto">
        <Search className="h-4 w-4" /> Search Properties
      </button>
    </form>
  );
}
