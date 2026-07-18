import { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';

const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Other'];
const empty = {
  title: '', description: '', bannerUrl: '', category: 'Technical',
  date: '', time: '', venue: '', registrationDeadline: '', totalSeats: 50,
};
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

function toInputDate(d) {
  if (!d) return '';
  return new Date(d).toISOString().slice(0, 10);
}

export default function EventFormModal({ event, onClose, onSaved }) {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (event) {
      setForm({
        title: event.title, description: event.description, bannerUrl: event.bannerUrl || '',
        category: event.category, date: toInputDate(event.date), time: event.time, venue: event.venue,
        registrationDeadline: toInputDate(event.registrationDeadline), totalSeats: event.totalSeats,
      });
    } else {
      setForm(empty);
    }
    setUploadError('');
  }, [event]);

  const handleFileSelect = async (file) => {
    setUploadError('');
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError('Please choose a JPEG, PNG, WEBP, or GIF image.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError('Image must be smaller than 5MB.');
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append('image', file);
      // Let the browser set the multipart boundary — don't set Content-Type manually.
      const { data } = await api.post('/uploads', body);
      setForm((f) => ({ ...f, bannerUrl: data.url }));
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (event) {
        await api.put(`/events/${event._id}`, form);
      } else {
        await api.post('/events', form);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-paper dark:bg-ink border border-ink/10 dark:border-paper/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 animate-fadeUp"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-2xl font-semibold mb-5">{event ? 'Edit event' : 'Create event'}</h2>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal" />
          <textarea required placeholder="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal" />

          <div>
            <label className="text-xs text-ink/50 dark:text-paper/50 block mb-1">Banner image</label>

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="relative rounded-lg border border-dashed border-ink/20 dark:border-paper/20 hover:border-signal/60 transition-colors cursor-pointer overflow-hidden bg-ink/[0.02] dark:bg-paper/[0.02]"
            >
              {form.bannerUrl ? (
                <div className="relative h-36">
                  <img src={form.bannerUrl} alt="Banner preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-ink/0 hover:bg-ink/40 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                    <span className="text-paper text-sm font-medium">Click or drop to replace</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setForm((f) => ({ ...f, bannerUrl: '' })); }}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-ink/70 text-paper flex items-center justify-center text-sm hover:bg-signal transition-colors"
                    aria-label="Remove banner image"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="h-28 flex flex-col items-center justify-center gap-1 text-ink/50 dark:text-paper/50 px-4 text-center">
                  {uploading ? (
                    <span className="text-sm">Uploading…</span>
                  ) : (
                    <>
                      <span className="text-sm font-medium">Click to upload or drag an image here</span>
                      <span className="text-xs">JPEG, PNG, WEBP, or GIF — up to 5MB</span>
                    </>
                  )}
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
            {uploadError && <p className="text-xs text-signal mt-1">{uploadError}</p>}

            <details className="mt-1.5">
              <summary className="text-xs text-ink/50 dark:text-paper/50 cursor-pointer hover:text-signal transition-colors">
                Or paste an image URL instead
              </summary>
              <input
                placeholder="https://…"
                value={form.bannerUrl}
                onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
                className="w-full mt-2 px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal"
              />
            </details>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input required placeholder="e.g. 10:00 AM" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}
              className="px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal" />
          </div>

          <input required placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal" />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-ink/50 dark:text-paper/50 block mb-1">Event date</label>
              <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal" />
            </div>
            <div>
              <label className="text-xs text-ink/50 dark:text-paper/50 block mb-1">Registration deadline</label>
              <input required type="date" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal" />
            </div>
          </div>

          <div>
            <label className="text-xs text-ink/50 dark:text-paper/50 block mb-1">Total seats</label>
            <input required type="number" min={1} value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal" />
          </div>

          {error && <p className="text-sm text-signal">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 hover:bg-ink/5 dark:hover:bg-paper/5 transition-colors">
              Cancel
            </button>
            <button disabled={busy || uploading} className="flex-1 py-2.5 rounded-lg bg-moss text-paper font-medium hover:bg-moss/90 transition-colors disabled:opacity-60">
              {busy ? 'Saving…' : event ? 'Save changes' : 'Create event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
