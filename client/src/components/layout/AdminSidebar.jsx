import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Building2, Clock, MessageSquare, Tag, Settings } from 'lucide-react';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/properties', label: 'Properties', icon: Building2 },
  { to: '/admin/pending', label: 'Pending Listings', icon: Clock },
  { to: '/admin/inquiries', label: 'Inquiries', icon: MessageSquare },
  { to: '/admin/categories', label: 'Categories', icon: Tag },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminSidebar() {
  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-stone/70 p-4 dark:border-white/10 lg:block">
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive
                    ? 'bg-ink text-ivory dark:bg-ivory dark:text-ink'
                    : 'text-ink-light hover:bg-stone/50 hover:text-ink dark:hover:bg-white/5 dark:hover:text-ivory'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <nav className="flex gap-1 overflow-x-auto border-b border-stone/70 px-4 py-2 dark:border-white/10 lg:hidden">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                isActive ? 'bg-ink text-ivory dark:bg-ivory dark:text-ink' : 'text-ink-light hover:bg-stone/50 dark:hover:bg-white/5'
              }`
            }
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
