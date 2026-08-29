import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Search as SearchIcon, MessagesSquare, ArrowRight } from 'lucide-react';
import SearchBox from '../components/property/SearchBox';
import PropertyCard from '../components/common/PropertyCard';
import { PropertyGridSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { propertyService } from '../services/propertyService';
import { categoryService } from '../services/categoryService';
import { PROPERTY_TYPES } from '../utils/constants';
import { Building2 } from 'lucide-react';

const trustPoints = [
  { icon: ShieldCheck, title: 'Verified properties', desc: 'Every listing is reviewed by our team before it goes live.' },
  { icon: SearchIcon, title: 'Easy search', desc: 'Powerful filters help you find exactly what fits your budget.' },
  { icon: MessagesSquare, title: 'Secure communication', desc: 'Message owners directly without sharing personal contact info upfront.' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      propertyService.list({ featured: true, limit: 8 }).catch(() => ({ properties: [] })),
      categoryService.list().catch(() => []),
    ]).then(([propRes, cats]) => {
      if (!active) return;
      setFeatured(propRes.properties || []);
      setCategories(cats || []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-stone/70 dark:border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div className="animate-fadeUp">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brass/10 px-3 py-1 text-xs font-semibold text-brass-dark dark:text-brass-light">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified listings across India
            </span>
            <h1 className="mt-4 font-display text-4xl leading-tight text-ink dark:text-ivory sm:text-5xl lg:text-[3.25rem]">
              Find a place you'll <span className="text-brass-dark dark:text-brass-light">love</span> to live.
            </h1>
            <p className="mt-4 max-w-lg text-ink-light">
              Discover verified homes, apartments, villas and commercial properties in locations that matter to you.
            </p>
          </div>
          <div className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl">
              <img
                src="https://loremflickr.com/1000/750/house,architecture?lock=1"
                alt="A modern home exterior"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-10 left-1/2 w-[92%] -translate-x-1/2 sm:-bottom-8">
              <SearchBox />
            </div>
          </div>
        </div>
        <div className="h-14 sm:h-10" />
      </section>

      {/* Trust strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {trustPoints.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5 rounded-2xl border border-stone/70 p-5 dark:border-white/10">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brass/10 text-brass-dark dark:text-brass-light">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-base text-ink dark:text-ivory">{title}</p>
                <p className="mt-1 text-sm text-ink-light">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Browse by category */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h2 className="section-heading">Browse by category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {(categories.length ? categories : PROPERTY_TYPES.map((name) => ({ name }))).map((cat) => (
            <Link
              key={cat.name}
              to={`/properties?propertyType=${encodeURIComponent(cat.name)}`}
              className="card flex flex-col items-center gap-2.5 px-3 py-6 text-center transition-shadow hover:shadow-card-hover"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brass/10 text-brass-dark dark:text-brass-light">
                <Building2 className="h-5 w-5" />
              </span>
              <span className="text-sm font-medium text-ink dark:text-ivory">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured properties */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="section-heading">Featured properties</h2>
          <Link to="/properties" className="hidden items-center gap-1 text-sm font-semibold text-brass-dark hover:underline dark:text-brass-light sm:flex">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <PropertyGridSkeleton count={8} />
        ) : featured.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featured.map((p) => (
              <PropertyCard key={p._id} property={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No featured properties yet"
            description="Seed the database or check back soon — new listings are added regularly."
            actionLabel="Browse all properties"
            actionTo="/properties"
          />
        )}
        <div className="mt-8 text-center sm:hidden">
          <Link to="/properties" className="btn-secondary">
            View all properties
          </Link>
        </div>
      </section>
    </div>
  );
}
