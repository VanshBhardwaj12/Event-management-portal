import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import EventCard from '../components/EventCard';
import { EventGridSkeleton } from '../components/Skeletons';
import Pagination from '../components/Pagination';
import CalendarView from '../components/CalendarView';

const CATEGORIES = ['All', 'Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Other'];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [view, setView] = useState('list'); // 'list' | 'calendar'

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events', {
        params: {
          search: search || undefined,
          category,
          page: view === 'calendar' ? 1 : page,
          limit: view === 'calendar' ? 200 : 9,
          upcoming: true,
        },
      });
      setEvents(data.events);
      setPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category, page, view]);

  useEffect(() => {
    const t = setTimeout(fetchEvents, 300);
    return () => clearTimeout(t);
  }, [fetchEvents]);

  useEffect(() => setPage(1), [search, category]);

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <section className="mb-10">
        <p className="font-mono text-xs uppercase tracking-widest text-signal mb-3">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.05] max-w-2xl">
          What's happening on campus.
        </h1>
        <p className="text-ink/60 dark:text-paper/60 mt-3 max-w-lg">
          Discover, register, and keep track of every event your college is running — all in one board.
        </p>
      </section>

      <section className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events, venues…"
          className="w-full sm:w-72 px-4 py-2.5 rounded-full border border-ink/15 dark:border-paper/15 bg-transparent focus:outline-none focus:ring-2 focus:ring-signal text-sm"
        />
        <div className="flex flex-wrap gap-2 items-center">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                category === c
                  ? 'bg-moss text-paper border-moss'
                  : 'border-ink/15 dark:border-paper/15 hover:border-moss'
              }`}
            >
              {c}
            </button>
          ))}
          <div className="flex ml-1 rounded-full border border-ink/15 dark:border-paper/15 overflow-hidden text-sm">
            <button
              onClick={() => setView('list')}
              className={`px-3.5 py-1.5 font-medium transition-colors ${view === 'list' ? 'bg-signal text-paper' : 'hover:bg-ink/5 dark:hover:bg-paper/10'}`}
            >
              List
            </button>
            <button
              onClick={() => setView('calendar')}
              className={`px-3.5 py-1.5 font-medium transition-colors ${view === 'calendar' ? 'bg-signal text-paper' : 'hover:bg-ink/5 dark:hover:bg-paper/10'}`}
            >
              Calendar
            </button>
          </div>
        </div>
      </section>

      {loading ? (
        <EventGridSkeleton />
      ) : events.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-ink/15 dark:border-paper/15 rounded-2xl">
          <p className="font-display text-xl mb-1">No events match that search.</p>
          <p className="text-ink/50 dark:text-paper/50 text-sm">Try a different keyword or category.</p>
        </div>
      ) : view === 'calendar' ? (
        <CalendarView events={events} />
      ) : (
        <>
          <p className="text-sm text-ink/50 dark:text-paper/50 mb-4 font-mono">{total} upcoming event{total !== 1 ? 's' : ''}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map((ev, i) => (
              <EventCard key={ev._id} event={ev} index={i} />
            ))}
          </div>
          <Pagination page={page} pages={pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
