import type { DemoDeadline } from '../../../lib/companiesDemo';
import { Figure } from './shared';
import { fmt, plural } from './labels';

export interface DeadlineTimelineProps {
  deadlines: DemoDeadline[];
  /** ISO date drawn as the marker. */
  today: string;
  /** Most dates to draw; the rest are named in the table. */
  max?: number;
  isPlaceholder?: boolean;
  reviewStatus?: string;
  caption?: string;
}

export interface Placed { item: DemoDeadline; x: number; lane: number; anchor: 'start' | 'end' }

const DAY = 86400000;
const t = (iso: string) => Date.parse(`${iso}T12:00:00Z`);

/**
 * Place markers by date on a line of `width` units. Labels sit in lanes below the line; a label goes
 * in the first lane where it does not overlap the previous one. Pure, so it is tested.
 */
export function layoutDeadlines(items: DemoDeadline[], today: string, width: number, labelWidth = 176, pad = 24): Placed[] {
  if (items.length === 0) return [];
  const start = t(today);
  const end = Math.max(...items.map((d) => t(d.date)), start + 30 * DAY);
  const span = end - start;
  const inner = width - pad * 2;
  const placed: Placed[] = [];
  const lastRight: number[] = [];
  const sorted = [...items].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0));
  for (const item of sorted) {
    const x = pad + ((t(item.date) - start) / span) * inner;
    const anchor: Placed['anchor'] = x > width - labelWidth ? 'end' : 'start';
    const left = anchor === 'start' ? x + 8 : x - labelWidth - 8;
    let lane = 0;
    while (lastRight[lane] !== undefined && lastRight[lane] > left) lane++;
    lastRight[lane] = left + labelWidth + 8;
    placed.push({ item, x, lane, anchor });
  }
  return placed;
}

const keyOf = (d: DemoDeadline) => `${d.kind}-${d.instrumentId}-${d.date}`;

export function DeadlineTimeline({ deadlines, today, max = 6, isPlaceholder, reviewStatus, caption }: DeadlineTimelineProps) {
  const shown = deadlines.slice(0, max);
  const more = deadlines.length - shown.length;
  const W = 720;
  const placed = layoutDeadlines(shown, today, W);
  const lanes = placed.reduce((m, p) => Math.max(m, p.lane + 1), 1);
  const laneH = 46;
  const axisY = 40;
  const H = axisY + 24 + lanes * laneH;
  const summary = shown.map((d) => `${fmt(d.date)}: ${d.shortName} ${d.kind === 'starts' ? 'starts' : 'ends'}`).join('; ');
  const text = caption ?? 'Dates still to come for the fictional profile, counted from today. A date where duties end is marked as well as one where they start.';
  const empty = isPlaceholder || shown.length === 0;
  return (
    <Figure
      title="Next deadlines"
      caption={text}
      className="fcv-dl"
      reviewStatus={reviewStatus}
      placeholder={isPlaceholder}
      table={!empty ? (
        <table className="fcv-table">
          <thead><tr><th scope="col">Date</th><th scope="col">What happens</th><th scope="col">Law</th><th scope="col">Duties</th><th scope="col">Days from today</th></tr></thead>
          <tbody>
            {deadlines.map((d) => (
              <tr key={keyOf(d)}>
                <td>{fmt(d.date)}</td><td>{d.kind === 'starts' ? 'Duties start' : 'Duties end'}</td><td>{d.shortName}</td><td>{d.count}</td><td>{d.daysAway}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : undefined}
    >
      {empty ? (
        <p className="fcv-empty">{isPlaceholder ? 'Sample deadlines appear here with live data.' : 'No dates ahead for this profile.'}</p>
      ) : (
        <>
          <svg className="fcv-dl-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Timeline from ${fmt(today)}. ${summary}`}>
            <line x1={0} x2={W} y1={axisY} y2={axisY} className="fcv-axis" />
            <line x1={24} x2={24} y1={axisY - 24} y2={axisY + 10} className="fcv-today" />
            <text x={32} y={axisY - 14} className="fcv-svgt fcv-b">Today, {fmt(today)}</text>
            {placed.map(({ item, x, lane, anchor }) => {
              const y = axisY + 28 + lane * laneH;
              const tx = anchor === 'start' ? x + 10 : x - 10;
              const name = item.shortName.length > 30 ? `${item.shortName.slice(0, 29)}…` : item.shortName;
              return (
                <g key={keyOf(item)}>
                  <line x1={x} x2={x} y1={axisY} y2={y - 14} className="fcv-stem" />
                  {item.kind === 'starts'
                    ? <circle cx={x} cy={axisY} r={7} className="fcv-mk-start" />
                    : <rect x={x - 6} y={axisY - 6} width={12} height={12} className="fcv-mk-end" transform={`rotate(45 ${x} ${axisY})`} />}
                  <text x={tx} y={y} textAnchor={anchor} className="fcv-svgt fcv-b">{fmt(item.date)}, {item.kind === 'starts' ? 'starts' : 'ends'}</text>
                  <text x={tx} y={y + 16} textAnchor={anchor} className="fcv-svgt">{name}: {plural(item.count, 'duty', 'duties')}</text>
                </g>
              );
            })}
          </svg>
          <ol className="fcv-dl-list">
            <li className="fcv-dl-today"><span className="fcv-dl-date">Today</span><span>{fmt(today)}</span></li>
            {shown.map((d) => (
              <li key={keyOf(d)} className={`fcv-dl-${d.kind}`}>
                <span className="fcv-dl-date">{fmt(d.date)}</span>
                <span><b>{d.kind === 'starts' ? 'Starts' : 'Ends'}</b>: {d.shortName}, {plural(d.count, 'duty', 'duties')}<span className="fcv-muted"> ({plural(d.daysAway, 'day')} away)</span></span>
              </li>
            ))}
          </ol>
          {more > 0 && <p className="fcv-more">and {more} more {more === 1 ? 'date' : 'dates'} in the table</p>}
          <ul className="fcv-legend fcv-legend-row" aria-label="Legend">
            <li><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" className="fcv-mk-start" /></svg> Duties start</li>
            <li><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="3" width="10" height="10" className="fcv-mk-end" transform="rotate(45 8 8)" /></svg> Duties end</li>
          </ul>
        </>
      )}
    </Figure>
  );
}
