import { useEffect, useState } from 'react';
import api from '../../api/axios';

function StatCard({ label, value }) {
  return (
    <div className="p-5 rounded-2xl border border-ink/10 dark:border-paper/10">
      <p className="font-mono text-[11px] uppercase tracking-widest text-ink/40 dark:text-paper/40 mb-2">{label}</p>
      <p className="font-display text-3xl font-semibold">{value}</p>
    </div>
  );
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/events/stats/summary').then(({ data }) => setStats(data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => <div key={i} className="h-28 rounded-2xl skeleton" />)}
      </div>
    );
  }

  const maxCategory = Math.max(...(stats.byCategory.map((c) => c.count) || [1]), 1);
  const maxPopular = Math.max(...(stats.mostPopular.map((p) => p.registrations) || [1]), 1);

  return (
    <div className="space-y-8 animate-fadeUp">
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Total events" value={stats.totalEvents} />
        <StatCard label="Upcoming events" value={stats.upcomingEvents} />
        <StatCard label="Active registrations" value={stats.totalRegistrations} />
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl border border-ink/10 dark:border-paper/10">
          <h3 className="font-display text-lg font-semibold mb-4">Events by category</h3>
          <div className="space-y-3">
            {stats.byCategory.map((c) => (
              <div key={c._id}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{c._id}</span>
                  <span className="font-mono text-ink/50 dark:text-paper/50">{c.count}</span>
                </div>
                <div className="h-2 rounded-full bg-ink/5 dark:bg-paper/10 overflow-hidden">
                  <div className="h-full bg-moss rounded-full" style={{ width: `${(c.count / maxCategory) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-ink/10 dark:border-paper/10">
          <h3 className="font-display text-lg font-semibold mb-4">Most popular events</h3>
          <div className="space-y-3">
            {stats.mostPopular.length === 0 && <p className="text-sm text-ink/50 dark:text-paper/50">No registrations yet.</p>}
            {stats.mostPopular.map((p) => (
              <div key={p._id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="truncate pr-2">{p.title}</span>
                  <span className="font-mono text-ink/50 dark:text-paper/50">{p.registrations}</span>
                </div>
                <div className="h-2 rounded-full bg-ink/5 dark:bg-paper/10 overflow-hidden">
                  <div className="h-full bg-signal rounded-full" style={{ width: `${(p.registrations / maxPopular) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
