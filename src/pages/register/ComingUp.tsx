import { longDate, type Deadline } from '../../lib/register';
import { groupDeadlines } from './dateGroups';
import './comingUp.css';

/**
 * The dates still ahead, as a list (V-05): date, days away, then each system with its sentence. Replaces the dot chart,
 * whose "Today" and year labels overlapped and whose dates showed on hover only. Everything is text.
 */
export function ComingUp({ items, today = new Date() }: { items: Deadline[]; today?: Date }) {
  const iso = today.toISOString().slice(0, 10);
  const groups = groupDeadlines(items, iso);
  if (groups.length === 0) return <p className="small muted">No upcoming dates for these systems.</p>;
  return (
    <div className="cu">
      <p className="cu-today mono">Today, {longDate(iso)}</p>
      <ol className="cu-list" aria-label="Upcoming dates">
        {groups.map((g) => (
          <li key={g.iso} className="cu-item">
            <span className="cu-head">
              <time className="cu-date mono" dateTime={g.iso}>{g.long}</time>
              <span className="cu-away">{g.away}</span>
            </span>
            <ul className="cu-sys">
              {g.entries.map((e, i) => <li key={i}><b>{e.system}</b><span className="small muted cu-label">{e.label}</span></li>)}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
