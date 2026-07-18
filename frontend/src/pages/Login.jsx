import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      const dest = location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-5">
      <div className="w-full max-w-sm animate-fadeUp">
        <p className="font-mono text-xs uppercase tracking-widest text-signal mb-2">Welcome back</p>
        <h1 className="font-display text-3xl font-semibold mb-6">Log in to Vertex</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal"
              placeholder="you@college.edu"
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
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-sm text-signal">{error}</p>}

          <button
            disabled={busy}
            className="w-full py-2.5 rounded-lg bg-moss text-paper font-medium hover:bg-moss/90 transition-colors disabled:opacity-60"
          >
            {busy ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="text-sm text-ink/60 dark:text-paper/60 mt-6">
          New here?{' '}
          <Link to="/register" className="text-signal font-medium">
            Create an account
          </Link>
        </p>
        <p className="text-xs text-ink/40 dark:text-paper/40 mt-3 font-mono">
          Admin demo — admin@college.edu / Admin@123
        </p>
      </div>
    </div>
  );
}
