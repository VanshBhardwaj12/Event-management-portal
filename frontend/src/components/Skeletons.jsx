export function EventCardSkeleton() {
  return (
    <div className="rounded-2xl border border-ink/10 dark:border-paper/10 overflow-hidden">
      <div className="h-36 skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-1/2 rounded skeleton" />
        <div className="h-5 w-3/4 rounded skeleton" />
        <div className="h-3 w-full rounded skeleton" />
        <div className="h-3 w-2/3 rounded skeleton" />
      </div>
    </div>
  );
}

export function EventGridSkeleton({ count = 6 }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}
