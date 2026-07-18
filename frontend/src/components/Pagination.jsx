export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-8 font-mono text-sm">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="w-9 h-9 rounded-full border border-ink/15 dark:border-paper/15 disabled:opacity-30 hover:border-signal transition-colors"
      >
        ←
      </button>
      <span className="px-3">
        {page} / {pages}
      </span>
      <button
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        className="w-9 h-9 rounded-full border border-ink/15 dark:border-paper/15 disabled:opacity-30 hover:border-signal transition-colors"
      >
        →
      </button>
    </div>
  );
}
