/** Small adapter for the home page and framework guides. Imports only the lite file. */
import lite from '../data/graph/graph-lite.json';
import { pickDeadlines } from './graphCore';
import type { DeadlineLite, GraphLite, InstrumentLite } from './graphCore';

const data = lite as unknown as GraphLite;

export { FW_INSTRUMENTS, NOT_IN_GRAPH } from './graphMap';
export type { DeadlineLite, InstrumentLite };

export function liteMeta(): { graphVersion: string; asOf: string } {
  return { graphVersion: data.graphVersion, asOf: data.asOf };
}

export function instrumentsLite(): InstrumentLite[] {
  return data.instruments;
}

export function instrumentLite(id: string): InstrumentLite | undefined {
  return data.instruments.find((i) => i.id === id);
}

export function nextDeadlinesLite(n: number, today?: string): DeadlineLite[] {
  const short = new Map(data.instruments.map((i) => [i.id, i.shortName]));
  return pickDeadlines(data.deadlines, (id) => short.get(id) ?? id, n, today);
}
