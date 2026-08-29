import { Check } from 'lucide-react';
import { AMENITY_ICONS } from '../../utils/constants';

export default function AmenitiesList({ amenities }) {
  if (!amenities?.length) return <p className="text-sm text-ink-light">No amenities listed.</p>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {amenities.map((a) => {
        const Icon = AMENITY_ICONS[a] || Check;
        return (
          <div key={a} className="flex items-center gap-2.5 rounded-xl border border-stone/70 px-3 py-2.5 dark:border-white/10">
            <Icon className="h-4 w-4 shrink-0 text-brass" />
            <span className="text-sm text-ink dark:text-ivory">{a}</span>
          </div>
        );
      })}
    </div>
  );
}
