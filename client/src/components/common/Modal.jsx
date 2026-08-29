import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-surface p-6 shadow-card-hover animate-fadeUp dark:bg-surface-dark">
        <div className="mb-4 flex items-start justify-between">
          <h2 className="font-display text-lg text-ink dark:text-ivory">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-ink-light hover:text-ink dark:hover:text-ivory">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="text-sm text-ink-light">{children}</div>
        {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
}
