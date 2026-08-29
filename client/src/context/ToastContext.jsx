import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);
let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      idCounter += 1;
      const id = idCounter;
      setToasts((t) => [...t, { id, message, type }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`animate-fadeUp flex items-start gap-2.5 rounded-xl border bg-surface/95 px-4 py-3 shadow-card-hover backdrop-blur dark:bg-surface-dark/95 ${
              t.type === 'error' ? 'border-rust/30' : t.type === 'info' ? 'border-ink/15 dark:border-white/15' : 'border-sage/30'
            }`}
          >
            {t.type === 'error' ? (
              <XCircle className="h-5 w-5 shrink-0 text-rust" />
            ) : t.type === 'info' ? (
              <Info className="h-5 w-5 shrink-0 text-ink-light" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-sage" />
            )}
            <p className="flex-1 text-sm text-ink dark:text-ivory">{t.message}</p>
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification" className="text-ink-light hover:text-ink dark:hover:text-ivory">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
