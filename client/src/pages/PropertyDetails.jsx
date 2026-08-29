import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BedDouble, Bath, Ruler, MapPin, Eye, CalendarDays, Mail, Phone, Heart } from 'lucide-react';
import ImageGallery from '../components/property/ImageGallery';
import AmenitiesList from '../components/property/AmenitiesList';
import InquiryForm from '../components/property/InquiryForm';
import LocationMap from '../components/property/LocationMap';
import { StatusBadge } from '../components/common/Badges';
import { PageSpinner, Spinner } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { propertyService } from '../services/propertyService';
import { favoriteService } from '../services/favoriteService';
import { formatPrice, formatArea, formatDate, getErrorMessage } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { addRecentlyViewed } from '../utils/recentlyViewed';

export default function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [property, setProperty] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    propertyService
      .get(id)
      .then((res) => {
        if (!active) return;
        setProperty(res.property);
        setIsFavorited(res.isFavorited);
        addRecentlyViewed(res.property._id);
      })
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageSpinner />;

  if (error || !property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title="Property not found" description={error || "This listing may have been removed."} actionLabel="Back to Properties" actionTo="/properties" />
      </div>
    );
  }

  const isOwnerOrAdmin = user && (user.role === 'ADMIN' || user.id === property.owner?._id);

  const toggleFavorite = async () => {
    if (!user) {
      showToast('Log in to save properties to your favorites', 'info');
      return;
    }
    setFavoriteBusy(true);
    try {
      if (isFavorited) {
        await favoriteService.remove(property._id);
        setIsFavorited(false);
        showToast('Removed from favorites');
      } else {
        await favoriteService.add(property._id);
        setIsFavorited(true);
        showToast('Added to favorites');
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setFavoriteBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav className="mb-4 text-sm text-ink-light">
        <Link to="/properties" className="hover:text-ink dark:hover:text-ivory">
          Properties
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink dark:text-ivory">{property.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ImageGallery images={property.images} title={property.title} />

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-stone/60 px-2.5 py-1 text-xs font-semibold text-ink dark:bg-white/10 dark:text-ivory">{property.listingType}</span>
              <span className="rounded-full bg-stone/60 px-2.5 py-1 text-xs font-semibold text-ink dark:bg-white/10 dark:text-ivory">{property.propertyType}</span>
              {isOwnerOrAdmin && <StatusBadge status={property.status} />}
            </div>
            <h1 className="mt-3 font-display text-3xl text-ink dark:text-ivory">{property.title}</h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-ink-light">
              <MapPin className="h-4 w-4" /> {property.address}, {property.city}, {property.state} {property.pincode}
            </p>
            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="font-display text-3xl text-brass-dark dark:text-brass-light">{formatPrice(property)}</p>
              <button
                onClick={toggleFavorite}
                disabled={favoriteBusy}
                aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                aria-pressed={isFavorited}
                className="flex shrink-0 items-center gap-2 rounded-full border border-stone-dark px-4 py-2 text-sm font-medium text-ink hover:bg-stone/50 disabled:opacity-60 dark:border-white/15 dark:text-ivory dark:hover:bg-white/5"
              >
                {favoriteBusy ? <Spinner className="h-4 w-4" /> : <Heart className={`h-4 w-4 ${isFavorited ? 'fill-rust text-rust' : ''}`} />}
                {isFavorited ? 'Saved' : 'Save'}
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {property.bedrooms > 0 && (
                <div className="rounded-xl border border-stone/70 p-3.5 text-center dark:border-white/10">
                  <BedDouble className="mx-auto h-5 w-5 text-brass" />
                  <p className="mt-1.5 text-sm font-semibold text-ink dark:text-ivory">{property.bedrooms} Beds</p>
                </div>
              )}
              {property.bathrooms > 0 && (
                <div className="rounded-xl border border-stone/70 p-3.5 text-center dark:border-white/10">
                  <Bath className="mx-auto h-5 w-5 text-brass" />
                  <p className="mt-1.5 text-sm font-semibold text-ink dark:text-ivory">{property.bathrooms} Baths</p>
                </div>
              )}
              <div className="rounded-xl border border-stone/70 p-3.5 text-center dark:border-white/10">
                <Ruler className="mx-auto h-5 w-5 text-brass" />
                <p className="mt-1.5 text-sm font-semibold text-ink dark:text-ivory">{formatArea(property.area, property.areaUnit)}</p>
              </div>
              <div className="rounded-xl border border-stone/70 p-3.5 text-center dark:border-white/10">
                <Eye className="mx-auto h-5 w-5 text-brass" />
                <p className="mt-1.5 text-sm font-semibold text-ink dark:text-ivory">{property.views} views</p>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="font-display text-xl text-ink dark:text-ivory">Description</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-light">{property.description}</p>
            </div>

            <div className="mt-8">
              <h2 className="font-display text-xl text-ink dark:text-ivory">Amenities</h2>
              <div className="mt-3">
                <AmenitiesList amenities={property.amenities} />
              </div>
            </div>

            <div className="mt-8">
              <h2 className="font-display text-xl text-ink dark:text-ivory">Location</h2>
              <div className="mt-3">
                <LocationMap property={property} />
              </div>
            </div>

            <p className="mt-6 flex items-center gap-1.5 text-xs text-ink-light">
              <CalendarDays className="h-3.5 w-3.5" /> Posted on {formatDate(property.createdAt)}
            </p>
          </div>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-light">Listed by</p>
            <div className="flex items-center gap-3">
              {property.owner?.avatar ? (
                <img src={property.owner.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brass/20 font-display text-lg text-brass-dark">
                  {property.owner?.name?.[0]?.toUpperCase()}
                </span>
              )}
              <div>
                <p className="font-medium text-ink dark:text-ivory">{property.owner?.name}</p>
                <p className="text-xs text-ink-light">Member since {formatDate(property.owner?.createdAt)}</p>
              </div>
            </div>
            {user && (
              <div className="mt-4 space-y-2 border-t border-stone/70 pt-4 text-sm dark:border-white/10">
                <p className="flex items-center gap-2 text-ink-light">
                  <Mail className="h-4 w-4" /> {property.owner?.email}
                </p>
                <p className="flex items-center gap-2 text-ink-light">
                  <Phone className="h-4 w-4" /> {property.owner?.phone}
                </p>
              </div>
            )}
            {!user && <p className="mt-4 border-t border-stone/70 pt-4 text-xs text-ink-light dark:border-white/10">Log in to view direct contact details.</p>}
          </div>

          <InquiryForm propertyId={property._id} />
        </div>
      </div>
    </div>
  );
}
