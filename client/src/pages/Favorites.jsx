import { useEffect, useState } from 'react';
import { HeartOff } from 'lucide-react';
import PropertyCard from '../components/common/PropertyCard';
import { PropertyGridSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { favoriteService } from '../services/favoriteService';

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    favoriteService.list().then(setFavorites).finally(() => setLoading(false));
  }, []);

  const handleFavoriteChange = (propertyId, nowFavorited) => {
    if (!nowFavorited) {
      setFavorites((prev) => prev.filter((f) => f.property._id !== propertyId));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="section-heading">My favorites</h1>
      <p className="mt-1 text-sm text-ink-light">Properties you've saved for later.</p>

      <div className="mt-6">
        {loading ? (
          <PropertyGridSkeleton count={6} />
        ) : favorites.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {favorites.map((f) => (
              <PropertyCard key={f._id} property={f.property} initiallyFavorited onFavoriteChange={handleFavoriteChange} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={HeartOff}
            title="No saved properties yet"
            description="Start exploring properties and save the ones you love."
            actionLabel="Browse properties"
            actionTo="/properties"
          />
        )}
      </div>
    </div>
  );
}
