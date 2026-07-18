import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data.event);
      if (user?.role === 'student') {
        const reg = await api.get('/registrations/mine');
        setMyRegistrations(reg.data.registrations);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const myRegistration = myRegistrations.find((r) => r.event?._id === id);
  const isRegistered = Boolean(myRegistration);

  const handleRegister = async () => {
    if (!user) return navigate('/login', { state: { from: `/events/${id}` } });
    setBusy(true);
    setMessage(null);
    try {
      await api.post(`/registrations/${id}`);
      setMessage({ type: 'ok', text: "You're registered! See it under your dashboard." });
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Registration failed' });
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await api.delete(`/registrations/${id}`);
      setMessage({ type: 'ok', text: 'Registration cancelled.' });
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Cancellation failed' });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="max-w-3xl mx-auto px-5 py-16 skeleton h-96 rounded-2xl" />;
  }
  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-16 text-center">
        <p className="font-display text-2xl mb-2">Event not found</p>
        <Link to="/" className="text-signal">Back to events</Link>
      </div>
    );
  }

  const seatsLeft = event.seatsAvailable ?? Math.max(event.totalSeats - event.seatsBooked, 0);
  const deadlinePassed = new Date() > new Date(event.registrationDeadline);
  const isFull = seatsLeft <= 0;

  return (
    <div className="max-w-3xl mx-auto px-5 py-10 animate-fadeUp">
      <Link to="/" className="text-sm text-ink/50 dark:text-paper/50 hover:text-signal">← Back to events</Link>

      <div className="h-56 rounded-2xl bg-gradient-to-br from-moss to-ink mt-4 overflow-hidden">
        {event.bannerUrl && <img src={event.bannerUrl} alt="" className="w-full h-full object-cover" />}
      </div>

      <span className="inline-block mt-5 text-[11px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full bg-moss/10 text-moss dark:bg-moss/20 dark:text-sand">
        {event.category}
      </span>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-3">{event.title}</h1>
      <p className="text-ink/70 dark:text-paper/70 mt-3 leading-relaxed">{event.description}</p>

      <div className="grid sm:grid-cols-2 gap-4 mt-6 text-sm">
        <div className="p-4 rounded-xl border border-ink/10 dark:border-paper/10">
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink/40 dark:text-paper/40 mb-1">Date & time</p>
          <p className="font-medium">{formatDate(event.date)} · {event.time}</p>
        </div>
        <div className="p-4 rounded-xl border border-ink/10 dark:border-paper/10">
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink/40 dark:text-paper/40 mb-1">Venue</p>
          <p className="font-medium">{event.venue}</p>
        </div>
        <div className="p-4 rounded-xl border border-ink/10 dark:border-paper/10">
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink/40 dark:text-paper/40 mb-1">Registration closes</p>
          <p className="font-medium">{formatDate(event.registrationDeadline)}</p>
        </div>
        <div className="p-4 rounded-xl border border-ink/10 dark:border-paper/10">
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink/40 dark:text-paper/40 mb-1">Seats</p>
          <p className="font-medium">{seatsLeft} of {event.totalSeats} available</p>
        </div>
      </div>

      {message && (
        <p className={`mt-5 text-sm ${message.type === 'ok' ? 'text-moss dark:text-sand' : 'text-signal'}`}>
          {message.text}
        </p>
      )}

      <div className="mt-6">
        {user?.role === 'admin' ? (
          <p className="text-sm text-ink/50 dark:text-paper/50 font-mono">Admins manage this event from the Admin panel.</p>
        ) : isRegistered ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {myRegistration?.qrCode && (
              <div className="p-3 rounded-xl border border-ink/10 dark:border-paper/10 w-fit bg-white">
                <img src={myRegistration.qrCode} alt="Your entry QR ticket" className="w-28 h-28" />
                <p className="font-mono text-[10px] text-center text-ink/50 mt-1">Show at check-in</p>
              </div>
            )}
            <button
              onClick={handleCancel}
              disabled={busy}
              className="px-5 py-2.5 rounded-full border border-signal text-signal hover:bg-signal hover:text-paper transition-colors disabled:opacity-60 h-fit"
            >
              {busy ? 'Cancelling…' : 'Cancel registration'}
            </button>
          </div>
        ) : (
          <button
            onClick={handleRegister}
            disabled={busy || isFull || deadlinePassed}
            className="px-5 py-2.5 rounded-full bg-moss text-paper hover:bg-moss/90 transition-colors disabled:opacity-40"
          >
            {busy ? 'Registering…' : isFull ? 'Event full' : deadlinePassed ? 'Registration closed' : 'Register for this event'}
          </button>
        )}
      </div>
    </div>
  );
}
