import { PROPERTY_TYPES, LISTING_TYPES, AMENITIES, CITIES } from '../../utils/constants';

export default function FilterSidebar({ filters, onChange, onClear }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  const selectedAmenities = filters.amenities ? filters.amenities.split(',').filter(Boolean) : [];
  const toggleAmenity = (amenity) => {
    const next = selectedAmenities.includes(amenity)
      ? selectedAmenities.filter((a) => a !== amenity)
      : [...selectedAmenities, amenity];
    set('amenities', next.join(','));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg text-ink dark:text-ivory">Filters</h3>
        <button onClick={onClear} className="text-sm font-medium text-brass-dark hover:underline dark:text-brass-light">
          Clear all
        </button>
      </div>

      <div>
        <label className="label">Listing type</label>
        <div className="flex flex-wrap gap-2">
          {LISTING_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => set('listingType', filters.listingType === t ? '' : t)}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                filters.listingType === t
                  ? 'border-brass bg-brass/10 text-brass-dark dark:text-brass-light'
                  : 'border-stone-dark text-ink-light dark:border-white/15'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Property type</label>
        <select value={filters.propertyType || ''} onChange={(e) => set('propertyType', e.target.value)} className="input">
          <option value="">Any type</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">City</label>
        <select value={filters.city || ''} onChange={(e) => set('city', e.target.value)} className="input">
          <option value="">Any city</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Price range (₹)</label>
        <div className="flex items-center gap-2">
          <input type="number" placeholder="Min" value={filters.minPrice || ''} onChange={(e) => set('minPrice', e.target.value)} className="input" min="0" />
          <span className="text-ink-light">–</span>
          <input type="number" placeholder="Max" value={filters.maxPrice || ''} onChange={(e) => set('maxPrice', e.target.value)} className="input" min="0" />
        </div>
      </div>

      <div>
        <label className="label">Bedrooms</label>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => set('bedrooms', filters.bedrooms === String(n) ? '' : String(n))}
              className={`h-9 w-11 rounded-lg border text-sm ${
                filters.bedrooms === String(n)
                  ? 'border-brass bg-brass/10 text-brass-dark dark:text-brass-light'
                  : 'border-stone-dark text-ink-light dark:border-white/15'
              }`}
            >
              {n}+
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Bathrooms</label>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              onClick={() => set('bathrooms', filters.bathrooms === String(n) ? '' : String(n))}
              className={`h-9 w-11 rounded-lg border text-sm ${
                filters.bathrooms === String(n)
                  ? 'border-brass bg-brass/10 text-brass-dark dark:text-brass-light'
                  : 'border-stone-dark text-ink-light dark:border-white/15'
              }`}
            >
              {n}+
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Amenities</label>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map((a) => (
            <button
              key={a}
              onClick={() => toggleAmenity(a)}
              className={`rounded-full border px-3 py-1.5 text-xs ${
                selectedAmenities.includes(a)
                  ? 'border-brass bg-brass/10 text-brass-dark dark:text-brass-light'
                  : 'border-stone-dark text-ink-light dark:border-white/15'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
