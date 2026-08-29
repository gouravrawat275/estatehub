import { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';

export default function ImageGallery({ images, title }) {
  const [active, setActive] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const list = images && images.length ? images : ['https://loremflickr.com/1200/800/house,building?lock=1'];

  const next = () => setActive((a) => (a + 1) % list.length);
  const prev = () => setActive((a) => (a - 1 + list.length) % list.length);

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-stone dark:bg-white/5">
        <img src={list[active]} alt={`${title} — photo ${active + 1}`} className="h-full w-full object-cover" />
        {list.length > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 hover:scale-105 dark:bg-surface-dark/90"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 hover:scale-105 dark:bg-surface-dark/90"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
        <button
          onClick={() => setFullscreen(true)}
          aria-label="View fullscreen"
          className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5 text-xs font-medium hover:scale-105 dark:bg-surface-dark/90"
        >
          <Expand className="h-3.5 w-3.5" /> {active + 1}/{list.length}
        </button>
      </div>

      {list.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {list.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`View photo ${i + 1}`}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                active === i ? 'border-brass' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {fullscreen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/95 p-4" role="dialog" aria-modal="true" aria-label="Fullscreen image viewer">
          <button
            onClick={() => setFullscreen(false)}
            aria-label="Close fullscreen view"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          {list.length > 1 && (
            <button
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <img src={list[active]} alt={`${title} — photo ${active + 1}`} className="max-h-[85vh] max-w-full rounded-lg object-contain" />
          {list.length > 1 && (
            <button
              onClick={next}
              aria-label="Next image"
              className="absolute right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
