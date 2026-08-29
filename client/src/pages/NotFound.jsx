import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-7xl text-brass-dark dark:text-brass-light">404</p>
      <h1 className="mt-4 font-display text-2xl text-ink dark:text-ivory">Page not found</h1>
      <p className="mt-2 text-sm text-ink-light">The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="btn-primary mt-6 flex items-center gap-2">
        <Home className="h-4 w-4" /> Back to Home
      </Link>
    </div>
  );
}
