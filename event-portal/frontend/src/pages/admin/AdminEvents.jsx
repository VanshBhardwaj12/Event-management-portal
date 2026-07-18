import { useEffect, useState } from 'react';
import api from '../../api/axios';
import EventFormModal from './EventFormModal';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = create, object = edit
  const [expanded, setExpanded] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [regLoading, setRegLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events', { params: { limit: 100 } });
      setEvents(data.events);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event? This also removes its registrations.')) return;
    await api.delete(`/events/${id}`);
    load();
  };

  const [checkinInput, setCheckinInput] = useState('');
  const [checkinBusy, setCheckinBusy] = useState(false);
  const [checkinMsg, setCheckinMsg] = useState(null);

  const toggleRegistrations = async (id) => {
    if (expanded === id) {
      setExpanded(null);
      return;
    }
    setExpanded(id);
    setCheckinMsg(null);
    setRegLoading(true);
    try {
      const { data } = await api.get(`/registrations/event/${id}`);
      setRegistrations(data.registrations);
    } finally {
      setRegLoading(false);
    }
  };

  const refreshRegistrations = async (eventId) => {
    const { data } = await api.get(`/registrations/event/${eventId}`);
    setRegistrations(data.registrations);
  };

  const handleCheckIn = async (eventId) => {
    if (!checkinInput.trim()) return;
    setCheckinBusy(true);
    setCheckinMsg(null);
    try {
      const { data } = await api.post(`/registrations/checkin/${checkinInput.trim()}`);
      setCheckinMsg({ type: 'ok', text: data.message });
      setCheckinInput('');
      refreshRegistrations(eventId);
    } catch (err) {
      setCheckinMsg({ type: 'error', text: err.response?.data?.message || 'Check-in failed' });
    } finally {
      setCheckinBusy(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-5">
        <p className="text-sm text-ink/50 dark:text-paper/50 font-mono">{events.length} events</p>
        <button
          onClick={() => setEditing(null)}
          className="px-4 py-2 rounded-full bg-signal text-paper text-sm font-medium hover:bg-signal/90 transition-colors"
        >
          + New event
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-xl skeleton" />)}</div>
      ) : (
        <div className="space-y-3">
          {events.map((ev) => (
            <div key={ev._id} className="rounded-xl border border-ink/10 dark:border-paper/10 overflow-hidden animate-fadeUp">
              <div className="flex items-center justify-between gap-4 p-4 flex-wrap">
                <div>
                  <p className="font-medium">{ev.title}</p>
                  <p className="text-sm text-ink/50 dark:text-paper/50 font-mono">
                    {formatDate(ev.date)} · {ev.venue} · {ev.seatsBooked}/{ev.totalSeats} booked
                  </p>
                </div>
                <div className="flex gap-2 text-sm">
                  <button onClick={() => toggleRegistrations(ev._id)} className="px-3 py-1.5 rounded-full border border-ink/15 dark:border-paper/15 hover:border-moss transition-colors">
                    {expanded === ev._id ? 'Hide' : 'Registrations'}
                  </button>
                  <button onClick={() => setEditing(ev)} className="px-3 py-1.5 rounded-full border border-ink/15 dark:border-paper/15 hover:border-moss transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(ev._id)} className="px-3 py-1.5 rounded-full border border-ink/15 dark:border-paper/15 hover:border-signal hover:text-signal transition-colors">
                    Delete
                  </button>
                </div>
              </div>

              {expanded === ev._id && (
                <div className="border-t border-ink/10 dark:border-paper/10 p-4 bg-ink/[0.02] dark:bg-paper/[0.02] space-y-4">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={checkinInput}
                      onChange={(e) => setCheckinInput(e.target.value)}
                      placeholder="Paste registration ID from a scanned QR ticket to check in"
                      className="flex-1 px-3 py-2 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-signal font-mono"
                    />
                    <button
                      onClick={() => handleCheckIn(ev._id)}
                      disabled={checkinBusy}
                      className="px-4 py-2 rounded-lg bg-moss text-paper text-sm font-medium hover:bg-moss/90 transition-colors disabled:opacity-60 whitespace-nowrap"
                    >
                      {checkinBusy ? 'Checking in…' : 'Check in'}
                    </button>
                  </div>
                  {checkinMsg && (
                    <p className={`text-sm ${checkinMsg.type === 'ok' ? 'text-moss dark:text-sand' : 'text-signal'}`}>
                      {checkinMsg.text}
                    </p>
                  )}

                  {regLoading ? (
                    <div className="h-10 skeleton rounded" />
                  ) : registrations.length === 0 ? (
                    <p className="text-sm text-ink/50 dark:text-paper/50">No registrations yet.</p>
                  ) : (
                    <ul className="space-y-1.5 text-sm">
                      {registrations.map((r) => (
                        <li key={r._id} className="flex justify-between items-center gap-3">
                          <span className="flex items-center gap-2">
                            {r.student?.name}
                            {r.checkedIn && (
                              <span className="text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded-full bg-moss/10 text-moss dark:bg-moss/20 dark:text-sand">
                                Checked in
                              </span>
                            )}
                          </span>
                          <span className="text-ink/50 dark:text-paper/50 font-mono text-xs">{r.student?.email}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {editing !== undefined && (
        <EventFormModal
          event={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => { setEditing(undefined); load(); }}
        />
      )}
    </div>
  );
}
