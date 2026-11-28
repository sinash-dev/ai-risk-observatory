/**
 * Adapter for the AI Obligation Graph public bundle (a committed snapshot).
 * This is the only module that imports graph-bundle.json. Pages that only need
 * instruments and deadlines use graphLite.ts instead, so the full file stays
 * out of the home page and the framework guides.
 */
import bundleJson from '../data/graph/graph-bundle.json';
import type { FwId } from '../data/frameworks';
import { deadlineGroups, pickDeadlines, todayUtc } from './graphCore';
import type {
  Deadline,
  GraphBundle,
  GraphChange,
  GraphControl,
  GraphInstrument,
  GraphMapping,
  GraphObligation,
} from './graphCore';

export { REVIEWED, reviewLabel } from './graphCore';
export type { Deadline, GraphBundle, GraphChange, GraphControl, GraphInstrument, GraphMapping, GraphObligation };

const bundle = bundleJson as unknown as GraphBundle;

/**
 * Which graph instruments back each framework guide on this site.
 * A guide with an empty list has no graph data and keeps the site's own checked data.
 */
export const FW_INSTRUMENTS: Record<FwId, readonly string[]> = {
  eu: ['eu-ai-act'],
  gdpr: ['eu-gdpr'],
  us: ['us-ca-sb53', 'us-co-sb24-205', 'us-co-sb26-189', 'us-nyc-ll144', 'us-tx-traiga'],
  nist: ['nist-ai-rmf'],
  iso: ['iso-42001'],
  cn: ['cn-ai-labelling', 'cn-genai-measures'],
  kr: ['kr-ai-basic-act'],
  owasp: [],
  sg: [],
  uk: [],
};

/**
 * Not in graph v0.1.0. The owner decided on 2026-11-28 that these three stay out
 * until the graph covers them. Their guides keep the site's own checked data.
 */
export const NOT_IN_GRAPH: readonly FwId[] = ['owasp', 'sg', 'uk'];

export function graphMeta(): { graphVersion: string; asOf: string } {
  return { graphVersion: bundle.graphVersion, asOf: bundle.asOf };
}

export function instruments(): GraphInstrument[] {
  return bundle.instruments;
}

export function obligationsFor(instrumentId: string): GraphObligation[] {
  return bundle.obligations.filter((o) => o.instrumentId === instrumentId);
}

export function controls(): GraphControl[] {
  return bundle.controls;
}

export function mappingsFor(controlId: string): GraphMapping[] {
  return bundle.controlMappings.filter((m) => m.controlId === controlId);
}

/** Newest first, by date then id. */
export function changes(): GraphChange[] {
  return [...bundle.changes].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

export function nextDeadlines(n: number, today: string = todayUtc()): Deadline[] {
  const groups = deadlineGroups(bundle);
  const ids = new Map(groups.map((g) => [`${g.instrumentId}|${g.date}`, g.obligationIds]));
  const short = new Map(bundle.instruments.map((i) => [i.id, i.shortName]));
  return pickDeadlines(groups, (id) => short.get(id) ?? id, n, today).map((d) => ({
    ...d,
    obligationIds: ids.get(`${d.instrumentId}|${d.date}`) ?? [],
  }));
}

export type ById =
  | { type: 'instrument'; item: GraphInstrument }
  | { type: 'obligation'; item: GraphObligation }
  | { type: 'control'; item: GraphControl }
  | { type: 'change'; item: GraphChange };

export function byId(id: string): ById | undefined {
  const instrument = bundle.instruments.find((x) => x.id === id);
  if (instrument) return { type: 'instrument', item: instrument };
  const obligation = bundle.obligations.find((x) => x.id === id);
  if (obligation) return { type: 'obligation', item: obligation };
  const control = bundle.controls.find((x) => x.id === id);
  if (control) return { type: 'control', item: control };
  const change = bundle.changes.find((x) => x.id === id);
  if (change) return { type: 'change', item: change };
  return undefined;
}
