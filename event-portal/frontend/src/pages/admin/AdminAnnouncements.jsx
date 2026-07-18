import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: '', message: '', event: '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [ann, ev] = await Promise.all([
        api.get('/announcements'),
        api.get('/events', { params: { limit: 100 } }),
      ]);
      setAnnouncements(ann.data.announcements);
      setEvents(ev.data.events);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/announcements', { ...form, event: form.event || undefined });
      setForm({ title: '', message: '', event: '' });
      load();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    await api.delete(`/announcements/${id}`);
    load();
  };

  return (
    <div className="grid lg:grid-cols-[1fr_1.3fr] gap-8">
      <form onSubmit={handleSubmit} className="space-y-3.5 p-5 rounded-2xl border border-ink/10 dark:border-paper/10 h-fit">
        <h3 className="font-display text-lg font-semibold mb-1">Publish announcement</h3>
        <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal" />
        <textarea required placeholder="Message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal" />
        <select value={form.event} onChange={(e) => setForm({ ...form, event: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal">
          <option value="">Not linked to an event</option>
          {events.map((ev) => <option key={ev._id} value={ev._id}>{ev.title}</option>)}
        </select>
        <button disabled={busy} className="w-full py-2.5 rounded-lg bg-signal text-paper font-medium hover:bg-signal/90 transition-colors disabled:opacity-60">
          {busy ? 'Publishing…' : 'Publish'}
        </button>
      </form>

      <div>
        <h3 className="font-display text-lg font-semibold mb-3">Published ({announcements.length})</h3>
        {loading ? (
          <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-20 rounded-xl skeleton" />)}</div>
        ) : (
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a._id} className="p-4 rounded-xl border border-ink/10 dark:border-paper/10 flex justify-between gap-4">
                <div>
                  <p className="font-medium">{a.title}</p>
                  <p className="text-sm text-ink/60 dark:text-paper/60 line-clamp-2">{a.message}</p>
                </div>
                <button onClick={() => handleDelete(a._id)} className="text-sm text-ink/40 dark:text-paper/40 hover:text-signal whitespace-nowrap h-fit">
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
