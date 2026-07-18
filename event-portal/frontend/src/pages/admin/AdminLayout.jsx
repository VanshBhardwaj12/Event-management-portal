import { NavLink, Outlet } from 'react-router-dom';

const tabs = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/announcements', label: 'Announcements' },
];

export default function AdminLayout() {
  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <p className="font-mono text-xs uppercase tracking-widest text-signal mb-2">Admin panel</p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold mb-6">Run the event board.</h1>

      <div className="flex gap-1 border-b border-ink/10 dark:border-paper/10 mb-8">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                isActive
                  ? 'border-signal text-signal'
                  : 'border-transparent text-ink/50 dark:text-paper/50 hover:text-ink dark:hover:text-paper'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </div>

      <Outlet />
    </div>
  );
}
