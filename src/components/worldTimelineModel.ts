/** Pure grouping for the worldwide timeline: events by year, in timeline order. */
import { byTimeline, eventStatus, parseDate, type EventStatus } from '../lib/timelineDates';

export interface WorldEvent { date: string; text: string; f: string; id: string; y: number; status: EventStatus }

/** All events of the chosen frameworks (or all), placed and sorted. */
export function worldEvents(frameworks: { id: string; short: string; timeline: { date: string; text: string }[] }[], filter: string, now: Date): WorldEvent[] {
  return frameworks
    .filter((f) => filter === 'all' || f.id === filter)
    .flatMap((f) => f.timeline.map((t): WorldEvent => ({ ...t, f: f.short, id: f.id, y: parseDate(t.date), status: eventStatus(t.date, now) })))
    .sort(byTimeline);
}

/** Years in ascending order, each with its events. The list keeps the order of `events`. */
export function byYear(events: WorldEvent[]): { year: number; events: WorldEvent[] }[] {
  const years = Array.from(new Set(events.map((e) => Math.floor(e.y)))).sort((a, b) => a - b);
  return years.map((year) => ({ year, events: events.filter((e) => Math.floor(e.y) === year) }));
}
