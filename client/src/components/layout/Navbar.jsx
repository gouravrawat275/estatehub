import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Heart, Sun, Moon, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/properties?listingType=For+Sale', label: 'Buy' },
  { to: '/properties?listingType=For+Rent', label: 'Rent' },
  { to: '/properties', label: 'Properties' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    showToast('Logged out successfully');
    navigate('/');
  };

  const dashboardPath = user?.role === 'ADMIN' ? '/admin' : user?.role === 'OWNER' ? '/owner/dashboard' : '/dashboard';

  return (
    <header className="sticky top-0 z-50 border-b border-stone/70 bg-ivory/90 backdrop-blur dark:border-white/10 dark:bg-canvas-dark/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-ink dark:text-ivory">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-sm text-ivory dark:bg-ivory dark:text-ink">
            E
          </span>
          EstateHub
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-brass-dark dark:text-brass-light' : 'text-ink-light hover:text-ink dark:hover:text-ivory'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-light hover:bg-stone/60 hover:text-ink dark:hover:bg-white/10 dark:hover:text-ivory"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {user && (
            <Link
              to="/favorites"
              aria-label="Favorites"
              className="hidden h-9 w-9 items-center justify-center rounded-full text-ink-light hover:bg-stone/60 hover:text-ink dark:hover:bg-white/10 dark:hover:text-ivory sm:flex"
            >
              <Heart className="h-5 w-5" />
            </Link>
          )}

          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-stone-dark py-1 pl-1 pr-3 hover:bg-stone/40 dark:border-white/15 dark:hover:bg-white/5"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="h-7 w-7 rounded-full object-cover" />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brass/20 text-xs font-semibold text-brass-dark">
                    {user.name?.[0]?.toUpperCase()}
                  </span>
                )}
                <span className="hidden text-sm font-medium text-ink dark:text-ivory sm:inline">{user.name?.split(' ')[0]}</span>
              </button>
              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-52 rounded-xl border border-stone bg-surface p-1.5 shadow-card-hover dark:border-white/10 dark:bg-surface-dark">
                    <Link
                      to={dashboardPath}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-stone/50 dark:text-ivory dark:hover:bg-white/5"
                    >
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-stone/50 dark:text-ivory dark:hover:bg-white/5"
                    >
                      <User className="h-4 w-4" /> Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rust hover:bg-rust/10"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-ghost px-3 py-2 text-sm font-medium">
                Login
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2 text-sm">
                Register
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink dark:text-ivory lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone/70 px-4 py-3 dark:border-white/10 lg:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-stone/50 dark:text-ivory dark:hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  to="/favorites"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-stone/50 dark:text-ivory dark:hover:bg-white/5"
                >
                  Favorites
                </Link>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-stone/50 dark:text-ivory dark:hover:bg-white/5"
                >
                  Dashboard
                </Link>
                <button onClick={handleLogout} className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rust hover:bg-rust/10">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-stone/50 dark:text-ivory dark:hover:bg-white/5"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-stone/50 dark:text-ivory dark:hover:bg-white/5"
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
