import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Linkedin } from 'lucide-react';

const columns = [
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'Careers', to: '/contact' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'Buy', to: '/properties?listingType=For+Sale' },
      { label: 'Rent', to: '/properties?listingType=For+Rent' },
      { label: 'Properties', to: '/properties' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help Center', to: '/contact' },
      { label: 'Privacy Policy', to: '/contact' },
      { label: 'Terms', to: '/contact' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-stone/70 bg-ivory dark:border-white/10 dark:bg-canvas-dark">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-ink dark:text-ivory">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-sm text-ivory dark:bg-ivory dark:text-ink">
                E
              </span>
              EstateHub
            </Link>
            <p className="mt-3 max-w-xs text-sm text-ink-light">Find a place you'll love to live.</p>
            <div className="mt-5 flex gap-3">
              {[Facebook, Instagram, Twitter, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-dark text-ink-light hover:border-brass hover:text-brass dark:border-white/15"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <p className="font-display text-sm font-semibold text-ink dark:text-ivory">{col.title}</p>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-ink-light hover:text-ink dark:hover:text-ivory">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-stone/70 pt-6 text-sm text-ink-light dark:border-white/10">
          © 2026 EstateHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
