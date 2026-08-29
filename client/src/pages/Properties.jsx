import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, SearchX } from 'lucide-react';
import PropertyCard from '../components/common/PropertyCard';
import { PropertyGridSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import FilterSidebar from '../components/property/FilterSidebar';
import Pagination from '../components/common/Pagination';
import { propertyService } from '../services/propertyService';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'popular', label: 'Most Popular' },
];

const FILTER_KEYS = ['search', 'city', 'state', 'propertyType', 'listingType', 'minPrice', 'maxPrice', 'bedrooms', 'bathrooms', 'amenities'];

export default function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, searchParams.get(k) || '']));
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = { ...filters, sort, page, limit: 12 };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);

    propertyService
      .list(params)
      .then((res) => {
        if (!active) return;
        setProperties(res.properties);
        setPagination(res.pagination);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    next.delete('page');
    setSearchParams(next);
  };

  const handleFilterChange = (newFilters) => {
    updateParams(newFilters);
  };

  const clearFilters = () => {
    setSearchParams(searchParams.get('sort') ? { sort: searchParams.get('sort') } : {});
    setSearchInput('');
  };

  const submitSearch = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput });
  };

  const activeFilterCount = FILTER_KEYS.filter((k) => filters[k]).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="section-heading">Explore properties</h1>
        <p className="mt-1 text-sm text-ink-light">
          {loading ? 'Searching…' : `${pagination.total} propert${pagination.total === 1 ? 'y' : 'ies'} found`}
        </p>
      </div>

      <form onSubmit={submitSearch} className="mb-6 flex gap-2">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by title, locality or city..."
          className="input"
        />
        <button type="submit" className="btn-secondary shrink-0">
          Search
        </button>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="btn-secondary flex shrink-0 items-center gap-1.5 lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {activeFilterCount > 0 && <span className="rounded-full bg-brass px-1.5 text-xs text-white">{activeFilterCount}</span>}
        </button>
      </form>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <FilterSidebar filters={filters} onChange={handleFilterChange} onClear={clearFilters} />
        </aside>

        <div>
          <div className="mb-5 flex items-center justify-end">
            <select value={sort} onChange={(e) => updateParams({ sort: e.target.value })} className="input w-auto" aria-label="Sort by">
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  Sort: {o.label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <PropertyGridSkeleton count={9} />
          ) : properties.length ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {properties.map((p) => (
                  <PropertyCard key={p._id} property={p} />
                ))}
              </div>
              <div className="mt-10">
                <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={(p) => updateParams({ page: String(p) })} />
              </div>
            </>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No properties found"
              description="Try changing your filters or search location."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-[85%] max-w-sm overflow-y-auto bg-surface p-5 dark:bg-surface-dark">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-display text-lg text-ink dark:text-ivory">Filters</p>
              <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5 text-ink dark:text-ivory" />
              </button>
            </div>
            <FilterSidebar filters={filters} onChange={handleFilterChange} onClear={clearFilters} />
            <button onClick={() => setMobileFiltersOpen(false)} className="btn-primary mt-6 w-full">
              Show {pagination.total} results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
