import { ShieldCheck } from 'lucide-react';
import { STATUS_COLORS, INQUIRY_STATUS_COLORS } from '../../utils/constants';

export function StatusBadge({ status, kind = 'property' }) {
  const colors = kind === 'inquiry' ? INQUIRY_STATUS_COLORS : STATUS_COLORS;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${colors[status] || 'text-ink-light bg-stone'}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function FeaturedBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/90 px-2.5 py-1 text-xs font-semibold text-ivory dark:bg-ivory/90 dark:text-ink">
      <span className="h-1.5 w-1.5 rounded-full bg-brass-light" />
      Featured
    </span>
  );
}

export function VerifiedSeal({ size = 'sm' }) {
  const dims = size === 'sm' ? 'h-6 w-6' : 'h-9 w-9';
  const iconDims = size === 'sm' ? 'h-3 w-3' : 'h-4 w-4';
  return (
    <span className={`inline-flex items-center justify-center rounded-full border-2 border-brass p-0.5 ${dims}`} title="Verified owner">
      <span className="flex h-full w-full items-center justify-center rounded-full bg-brass">
        <ShieldCheck className={`${iconDims} text-white`} />
      </span>
    </span>
  );
}
