import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  const pages = [];
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-dark text-ink disabled:opacity-40 hover:bg-stone/50 dark:border-white/15 dark:text-ivory dark:hover:bg-white/5"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {start > 1 && <span className="px-1 text-ink-light">…</span>}
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={`h-9 w-9 rounded-full text-sm font-medium ${
            p === page
              ? 'bg-ink text-ivory dark:bg-ivory dark:text-ink'
              : 'text-ink hover:bg-stone/50 dark:text-ivory dark:hover:bg-white/5'
          }`}
        >
          {p}
        </button>
      ))}
      {end < totalPages && <span className="px-1 text-ink-light">…</span>}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-dark text-ink disabled:opacity-40 hover:bg-stone/50 dark:border-white/15 dark:text-ivory dark:hover:bg-white/5"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
