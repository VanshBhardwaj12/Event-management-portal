import { useEffect, useState } from 'react';
import api from '../api/axios';

function timeAgo(d) {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/announcements').then(({ data }) => setAnnouncements(data.announcements)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      <p className="font-mono text-xs uppercase tracking-widest text-signal mb-2">Notice board</p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold mb-8">Announcements</h1>

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-xl skeleton" />)}</div>
      ) : announcements.length === 0 ? (
        <p className="text-ink/50 dark:text-paper/50 text-center py-16">Nothing posted yet — check back soon.</p>
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div key={a._id} className="p-5 rounded-xl border border-ink/10 dark:border-paper/10 animate-fadeUp">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-lg font-semibold">{a.title}</h3>
                <span className="text-xs font-mono text-ink/40 dark:text-paper/40 whitespace-nowrap">{timeAgo(a.createdAt)}</span>
              </div>
              {a.event && (
                <span className="inline-block mt-1 text-[11px] font-mono uppercase tracking-widest text-moss dark:text-sand">
                  Re: {a.event.title}
                </span>
              )}
              <p className="text-ink/70 dark:text-paper/70 mt-2 leading-relaxed">{a.message}</p>
              <p className="text-xs text-ink/40 dark:text-paper/40 mt-3">— {a.createdBy?.name || 'Admin'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
