import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center px-5">
      <p className="font-mono text-signal text-sm mb-2">404</p>
      <h1 className="font-display text-3xl font-semibold mb-3">Page not found</h1>
      <Link to="/" className="text-signal font-medium">Back to events</Link>
    </div>
  );
}
