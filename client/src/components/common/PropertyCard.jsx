import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Heart, BedDouble, Bath, Ruler, MapPin } from 'lucide-react';
import { formatPrice, formatArea } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { favoriteService } from '../../services/favoriteService';
import { FeaturedBadge } from './Badges';

export default function PropertyCard({
  property,
  initiallyFavorited = false,
  compact = false,
  showFavorite = true,
  showOwner = false,
  onFavoriteChange,
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [favorited, setFavorited] = useState(initiallyFavorited);
  const [busy, setBusy] = useState(false);

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Log in to save properties to your favorites', 'info');
      return;
    }
    setBusy(true);
    try {
      if (favorited) {
        await favoriteService.remove(property._id);
        setFavorited(false);
        showToast('Removed from favorites');
      } else {
        await favoriteService.add(property._id);
        setFavorited(true);
        showToast('Added to favorites');
      }
      onFavoriteChange?.(property._id, !favorited);
    } catch (err) {
      showToast(err?.response?.data?.message || 'Something went wrong', 'error');
    } finally {
      setBusy(false);
    }
  };

  const image = property.images?.[0] || 'https://loremflickr.com/900/600/house,building?lock=1';

  return (
    <Link to={`/property/${property._id}`} className="card group block overflow-hidden transition-shadow hover:shadow-card-hover">
      <div className={`relative overflow-hidden ${compact ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
        <img
          src={image}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {property.featured && <FeaturedBadge />}
          <span className="inline-flex items-center rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold text-ink backdrop-blur dark:bg-surface-dark/90 dark:text-ivory">
            {property.listingType}
          </span>
        </div>
        {showFavorite && (
          <button
            onClick={toggleFavorite}
            disabled={busy}
            aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
            aria-pressed={favorited}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 backdrop-blur transition-transform hover:scale-105 dark:bg-surface-dark/90"
          >
            <Heart className={`h-4 w-4 ${favorited ? 'fill-rust text-rust' : 'text-ink dark:text-ivory'}`} />
          </button>
        )}
      </div>
      <div className={compact ? 'p-3.5' : 'p-4'}>
        <p className="line-clamp-1 font-display text-lg leading-snug text-ink dark:text-ivory">{property.title}</p>
        <p className="mt-1 flex items-center gap-1 text-sm text-ink-light">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-1">
            {property.city}, {property.state}
          </span>
        </p>
        <p className="mt-2.5 font-display text-xl text-brass-dark dark:text-brass-light">{formatPrice(property)}</p>
        <div className="mt-3 flex items-center gap-4 border-t border-stone/70 pt-3 text-sm text-ink-light dark:border-white/10">
          {property.bedrooms > 0 && (
            <span className="flex items-center gap-1">
              <BedDouble className="h-4 w-4" />
              {property.bedrooms}
            </span>
          )}
          {property.bathrooms > 0 && (
            <span className="flex items-center gap-1">
              <Bath className="h-4 w-4" />
              {property.bathrooms}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Ruler className="h-4 w-4" />
            {formatArea(property.area, property.areaUnit)}
          </span>
        </div>
        {showOwner && property.owner?.name && (
          <p className="mt-3 border-t border-stone/70 pt-3 text-xs text-ink-light dark:border-white/10">Listed by {property.owner.name}</p>
        )}
      </div>
    </Link>
  );
}
