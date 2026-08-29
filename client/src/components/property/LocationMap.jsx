import { MapPin } from 'lucide-react';

export default function LocationMap({ property }) {
  const apiKey = import.meta.env.VITE_MAP_API_KEY;
  const hasCoords = property.latitude && property.longitude;

  if (apiKey && hasCoords) {
    const src = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${property.latitude},${property.longitude}`;
    return (
      <div className="overflow-hidden rounded-2xl border border-stone/70 dark:border-white/10">
        <iframe title="Property location" src={src} className="h-72 w-full" loading="lazy" allowFullScreen />
      </div>
    );
  }

  // No map API key configured (or no coordinates saved) — a clean, non-breaking placeholder
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-dark bg-stone/30 px-6 py-10 text-center dark:border-white/15 dark:bg-white/5">
      <MapPin className="mb-3 h-6 w-6 text-brass" />
      <p className="font-medium text-ink dark:text-ivory">{property.address}</p>
      <p className="mt-1 text-sm text-ink-light">
        {property.city}, {property.state} {property.pincode}
      </p>
      {hasCoords && (
        <p className="mt-1 text-xs text-ink-light">
          {property.latitude}, {property.longitude}
        </p>
      )}
      <p className="mt-3 text-xs text-ink-light">Add a Maps/Mapbox API key to enable the interactive map.</p>
    </div>
  );
}
