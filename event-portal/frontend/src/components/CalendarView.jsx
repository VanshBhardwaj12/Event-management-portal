import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default function CalendarView({ events }) {
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState(null);

  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const days = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [cursor]);

  const eventsByDay = useMemo(() => {
    const map = new Map();
    events.forEach((ev) => {
      const key = new Date(ev.date).toDateString();
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(ev);
    });
    return map;
  }, [events]);

  const selectedEvents = selected ? eventsByDay.get(selected.toDateString()) || [] : [];

  return (
    <div className="animate-fadeUp">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-xl font-semibold">{monthLabel}</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
            className="w-8 h-8 rounded-full border border-ink/15 dark:border-paper/15 hover:border-signal transition-colors"
          >
            ←
          </button>
          <button
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
            className="w-8 h-8 rounded-full border border-ink/15 dark:border-paper/15 hover:border-signal transition-colors"
          >
            →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
        {DAY_LABELS.map((d) => (
          <div key={d} className="text-[11px] font-mono uppercase tracking-widest text-ink/40 dark:text-paper/40 py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((date, i) => {
          if (!date) return <div key={i} />;
          const dayEvents = eventsByDay.get(date.toDateString()) || [];
          const isToday = sameDay(date, new Date());
          const isSelected = selected && sameDay(date, selected);
          return (
            <button
              key={i}
              onClick={() => setSelected(dayEvents.length ? date : null)}
              className={`aspect-square rounded-lg border text-sm flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isSelected
                  ? 'border-signal bg-signal/10'
                  : isToday
                  ? 'border-moss'
                  : 'border-ink/10 dark:border-paper/10'
              } ${dayEvents.length ? 'hover:border-signal cursor-pointer' : 'cursor-default text-ink/30 dark:text-paper/30'}`}
            >
              <span>{date.getDate()}</span>
              {dayEvents.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-signal" />}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-6">
          <p className="font-mono text-xs uppercase tracking-widest text-ink/40 dark:text-paper/40 mb-3">
            {selected.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <div className="space-y-2">
            {selectedEvents.map((ev) => (
              <Link
                key={ev._id}
                to={`/events/${ev._id}`}
                className="block p-3 rounded-lg border border-ink/10 dark:border-paper/10 hover:border-signal transition-colors"
              >
                <p className="font-medium">{ev.title}</p>
                <p className="text-sm text-ink/50 dark:text-paper/50 font-mono">{ev.time} · {ev.venue}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
