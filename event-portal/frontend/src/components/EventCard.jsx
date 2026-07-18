import { Link } from 'react-router-dom';

const categoryColor = {
  Technical: 'bg-moss/10 text-moss dark:bg-moss/20 dark:text-sand',
  Cultural: 'bg-signal/10 text-signal',
  Sports: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  Workshop: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  Seminar: 'bg-purple-500/10 text-purple-700 dark:text-purple-300',
  Other: 'bg-ink/10 text-ink/70 dark:bg-paper/10 dark:text-paper/70',
};

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function EventCard({ event, index = 0 }) {
  const seatsLeft = event.seatsAvailable ?? Math.max(event.totalSeats - event.seatsBooked, 0);
  const isFull = seatsLeft <= 0;
  const deadlinePassed = new Date() > new Date(event.registrationDeadline);

  return (
    <Link
      to={`/events/${event._id}`}
      className="group animate-fadeUp block rounded-2xl border border-ink/10 dark:border-paper/10 overflow-hidden bg-white/50 dark:bg-white/[0.03] hover:border-signal/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="h-36 bg-gradient-to-br from-moss to-ink relative overflow-hidden">
        {event.bannerUrl ? (
          <img src={event.bannerUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center font-display text-4xl text-paper/20">
            {event.category?.[0]}
          </div>
        )}
        <span className={`absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-full font-mono uppercase tracking-wide ${categoryColor[event.category] || categoryColor.Other} bg-paper`}>
          {event.category}
        </span>
      </div>
      <div className="p-4">
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink/50 dark:text-paper/50 mb-1">
          {formatDate(event.date)} · {event.time}
        </p>
        <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-signal transition-colors">
          {event.title}
        </h3>
        <p className="text-sm text-ink/60 dark:text-paper/60 mt-1 line-clamp-2">{event.description}</p>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-ink/10 dark:border-paper/10 text-sm">
          <span className="text-ink/60 dark:text-paper/60">{event.venue}</span>
          <span className={`font-medium ${isFull || deadlinePassed ? 'text-ink/40 dark:text-paper/40' : 'text-moss dark:text-sand'}`}>
            {isFull ? 'Full' : deadlinePassed ? 'Closed' : `${seatsLeft} seats left`}
          </span>
        </div>
      </div>
    </Link>
  );
}
