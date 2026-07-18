import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', department: user?.department || '' });
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    try {
      const { data } = await api.put('/auth/me', form);
      const updated = { ...user, ...data.user };
      setUser(updated);
      localStorage.setItem('vertex_user', JSON.stringify(updated));
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-5 py-10">
      <p className="font-mono text-xs uppercase tracking-widest text-signal mb-2">Account</p>
      <h1 className="font-display text-3xl font-semibold mb-8">Your profile</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium block mb-1">Name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal"
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Email</label>
          <input
            disabled
            value={user?.email}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ink/10 dark:border-paper/10 bg-ink/5 dark:bg-paper/5 text-ink/50 dark:text-paper/50"
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Department</label>
          <input
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal"
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Role</label>
          <input
            disabled
            value={user?.role}
            className="w-full px-3.5 py-2.5 rounded-lg border border-ink/10 dark:border-paper/10 bg-ink/5 dark:bg-paper/5 text-ink/50 dark:text-paper/50 capitalize"
          />
        </div>

        {saved && <p className="text-sm text-moss dark:text-sand">Profile updated.</p>}

        <button
          disabled={busy}
          className="px-5 py-2.5 rounded-full bg-moss text-paper font-medium hover:bg-moss/90 transition-colors disabled:opacity-60"
        >
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
