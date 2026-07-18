import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setBusy(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm animate-fadeUp">
        <p className="font-mono text-xs uppercase tracking-widest text-signal mb-2">Join the portal</p>
        <h1 className="font-display text-3xl font-semibold mb-6">Create your account</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-1">Full name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Department (optional)</label>
            <input
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal"
              placeholder="Computer Science"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal"
              placeholder="At least 6 characters"
            />
          </div>

          {error && <p className="text-sm text-signal">{error}</p>}

          <button
            disabled={busy}
            className="w-full py-2.5 rounded-lg bg-moss text-paper font-medium hover:bg-moss/90 transition-colors disabled:opacity-60"
          >
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-ink/60 dark:text-paper/60 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-signal font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
