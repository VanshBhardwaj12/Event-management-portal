import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../hooks/useDarkMode';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [dark, setDark] = useDarkMode();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 dark:border-paper/10 bg-paper/90 dark:bg-ink/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="w-2.5 h-2.5 rounded-full bg-signal group-hover:scale-125 transition-transform" />
          <span className="font-display text-xl font-semibold tracking-tight">Vertex</span>
          <span className="hidden sm:inline text-[11px] font-mono uppercase tracking-widest text-ink/50 dark:text-paper/50 ml-1">
            Campus Events
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2 text-sm font-medium">
          <Link to="/" className="px-3 py-1.5 rounded-full hover:bg-ink/5 dark:hover:bg-paper/10 transition-colors">
            Events
          </Link>
          {user && (
            <Link to="/announcements" className="px-3 py-1.5 rounded-full hover:bg-ink/5 dark:hover:bg-paper/10 transition-colors">
              Announcements
            </Link>
          )}
          {user && user.role === 'student' && (
            <Link to="/dashboard" className="px-3 py-1.5 rounded-full hover:bg-ink/5 dark:hover:bg-paper/10 transition-colors">
              Dashboard
            </Link>
          )}
          {user && user.role === 'admin' && (
            <Link to="/admin" className="px-3 py-1.5 rounded-full hover:bg-ink/5 dark:hover:bg-paper/10 transition-colors">
              Admin
            </Link>
          )}

          <button
            onClick={() => setDark(!dark)}
            aria-label="Toggle dark mode"
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-ink/5 dark:hover:bg-paper/10 transition-colors ml-1"
          >
            {dark ? '☀' : '☾'}
          </button>

          {user ? (
            <div className="flex items-center gap-2 ml-1">
              <Link
                to="/profile"
                className="hidden sm:inline text-ink/60 dark:text-paper/60 px-2"
              >
                {user.name.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-full border border-ink/15 dark:border-paper/15 hover:border-signal hover:text-signal transition-colors"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 ml-1">
              <Link to="/login" className="px-3 py-1.5 rounded-full hover:bg-ink/5 dark:hover:bg-paper/10 transition-colors">
                Log in
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 rounded-full bg-moss text-paper hover:bg-moss/90 transition-colors"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
