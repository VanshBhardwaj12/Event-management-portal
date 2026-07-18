import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Dashboard() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/registrations/mine');
      setRegistrations(data.registrations);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (eventId) => {
    setCancellingId(eventId);
    try {
      await api.delete(`/registrations/${eventId}`);
      load();
    } finally {
      setCancellingId(null);
    }
  };

  const upcoming = registrations.filter((r) => r.event && new Date(r.event.date) >= new Date());
  const past = registrations.filter((r) => r.event && new Date(r.event.date) < new Date());

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <p className="font-mono text-xs uppercase tracking-widest text-signal mb-2">Your dashboard</p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold mb-1">Hi, {user?.name?.split(' ')[0]}.</h1>
      <p className="text-ink/60 dark:text-paper/60 mb-8">Here's everything you're signed up for.</p>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <div key={i} className="h-20 rounded-xl skeleton" />)}
        </div>
      ) : registrations.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-ink/15 dark:border-paper/15 rounded-2xl">
          <p className="font-display text-xl mb-2">No registrations yet.</p>
          <Link to="/" className="text-signal font-medium">Browse events →</Link>
        </div>
      ) : (
        <>
          <h2 className="font-display text-xl font-semibold mb-3">Upcoming ({upcoming.length})</h2>
          <div className="space-y-3 mb-10">
            {upcoming.length === 0 && <p className="text-sm text-ink/50 dark:text-paper/50">No upcoming events.</p>}
            {upcoming.map((r) => (
              <div key={r._id} className="flex items-center justify-between gap-4 p-4 rounded-xl border border-ink/10 dark:border-paper/10 animate-fadeUp">
                <div className="flex items-center gap-4">
                  {r.qrCode && (
                    <img src={r.qrCode} alt="Entry QR ticket" className="w-14 h-14 rounded-lg border border-ink/10 dark:border-paper/10 bg-white p-1" />
                  )}
                  <div>
                    <Link to={`/events/${r.event._id}`} className="font-medium hover:text-signal transition-colors">
                      {r.event.title}
                    </Link>
                    <p className="text-sm text-ink/50 dark:text-paper/50 font-mono">
                      {formatDate(r.event.date)} · {r.event.venue}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleCancel(r.event._id)}
                  disabled={cancellingId === r.event._id}
                  className="text-sm px-3.5 py-1.5 rounded-full border border-ink/15 dark:border-paper/15 hover:border-signal hover:text-signal transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {cancellingId === r.event._id ? 'Cancelling…' : 'Cancel'}
                </button>
              </div>
            ))}
          </div>

          {past.length > 0 && (
            <>
              <h2 className="font-display text-xl font-semibold mb-3 text-ink/60 dark:text-paper/60">Past ({past.length})</h2>
              <div className="space-y-3">
                {past.map((r) => (
                  <div key={r._id} className="p-4 rounded-xl border border-ink/10 dark:border-paper/10 opacity-60">
                    <p className="font-medium">{r.event.title}</p>
                    <p className="text-sm text-ink/50 dark:text-paper/50 font-mono">{formatDate(r.event.date)} · {r.event.venue}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
