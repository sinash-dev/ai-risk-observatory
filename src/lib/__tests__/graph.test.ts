import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FRAMEWORKS } from '../../data/frameworks';
import {
  FW_INSTRUMENTS,
  NOT_IN_GRAPH,
  REVIEWED,
  byId,
  changes,
  controls,
  graphMeta,
  instruments,
  mappingsFor,
  nextDeadlines,
  obligationsFor,
  reviewLabel,
} from '../graph';
import { buildLite } from '../graphCore';
import type { GraphBundle } from '../graphCore';
import { instrumentLite, instrumentsLite, liteMeta, nextDeadlinesLite } from '../graphLite';

const dir = resolve(__dirname, '../../data/graph');
const bundlePath = resolve(dir, 'graph-bundle.json');
const litePath = resolve(dir, 'graph-lite.json');

describe('graph snapshot integrity', () => {
  it('has the snapshot files', () => {
    expect(existsSync(bundlePath), 'graph-bundle.json is missing; run npm run graph:sync <tag>').toBe(true);
    expect(existsSync(litePath), 'graph-lite.json is missing; run npm run graph:sync <tag>').toBe(true);
  });

  const bundle = JSON.parse(readFileSync(bundlePath, 'utf8')) as GraphBundle;

  it('uses schema 1.0 and is public', () => {
    expect(bundle.schemaVersion).toBe('1.0');
    expect(bundle.public).toBe(true);
    expect(bundle.graphVersion).toBeTruthy();
    expect(bundle.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  const ids = new Set(bundle.instruments.map((i) => i.id));

  it('maps every framework to the graph or lists it as not in the graph', () => {
    for (const f of FRAMEWORKS) {
      const mapped = (FW_INSTRUMENTS[f.id] ?? []).length > 0;
      const listed = NOT_IN_GRAPH.includes(f.id);
      expect(mapped || listed, `framework ${f.id} is neither mapped nor in NOT_IN_GRAPH`).toBe(true);
      expect(mapped && listed, `framework ${f.id} is both mapped and in NOT_IN_GRAPH`).toBe(false);
    }
  });

  it('maps only instruments that exist in the bundle', () => {
    for (const [fw, list] of Object.entries(FW_INSTRUMENTS)) {
      for (const id of list) expect(ids.has(id), `${fw} maps missing instrument ${id}`).toBe(true);
    }
  });

  it('has no dangling references', () => {
    const obl = new Set(bundle.obligations.map((o) => o.id));
    const ctl = new Set(bundle.controls.map((c) => c.id));
    expect(bundle.obligations.filter((o) => !ids.has(o.instrumentId)).map((o) => o.id)).toEqual([]);
    expect(
      bundle.controlMappings.filter((m) => !obl.has(m.obligationId) || !ctl.has(m.controlId)),
    ).toEqual([]);
    expect(bundle.changes.filter((c) => !ids.has(c.instrumentId)).map((c) => c.id)).toEqual([]);
    const dangling = bundle.changes.flatMap((c) =>
      c.affects.filter((a) => !obl.has(a)).map((a) => `${c.id} -> ${a}`),
    );
    expect(dangling, `change.affects has dangling ids: ${dangling.join(', ')}`).toEqual([]);
    expect(bundle.instruments.filter((i) => i.supersededBy && !ids.has(i.supersededBy)).map((i) => i.id)).toEqual([]);
  });

  it('keeps graph-lite.json in step with the bundle', () => {
    const lite: unknown = JSON.parse(readFileSync(litePath, 'utf8'));
    expect(lite, 'graph-lite.json is out of date: run npm run graph:sync <tag>').toEqual(buildLite(bundle));
  });
});

describe('adapter', () => {
  it('reports the graph version', () => {
    expect(graphMeta().graphVersion).toBe('2026.11.0');
    expect(liteMeta()).toEqual(graphMeta());
  });

  it('lists obligations, controls and mappings', () => {
    expect(instruments()).toHaveLength(12);
    expect(obligationsFor('eu-ai-act').length).toBeGreaterThan(0);
    expect(obligationsFor('nope')).toEqual([]);
    const c = controls()[0];
    for (const m of mappingsFor(c.id)) expect(m.controlId).toBe(c.id);
  });

  it('sorts changes newest first', () => {
    const dates = changes().map((c) => c.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('finds each type by id', () => {
    const i = instruments()[0];
    const o = obligationsFor(i.id)[0];
    const c = controls()[0];
    const ch = changes()[0];
    expect(byId(i.id)).toEqual({ type: 'instrument', item: i });
    expect(byId(o.id)).toEqual({ type: 'obligation', item: o });
    expect(byId(c.id)).toEqual({ type: 'control', item: c });
    expect(byId(ch.id)).toEqual({ type: 'change', item: ch });
    expect(byId('missing')).toBeUndefined();
  });

  it('labels drafts and not reviewed content', () => {
    expect(reviewLabel('machine_draft')).toBe('Draft – not yet reviewed');
    expect(reviewLabel('human_reviewed')).toBeNull();
    expect(reviewLabel('expert_verified')).toBeNull();
    expect(REVIEWED).toEqual(['human_reviewed', 'expert_verified']);
  });
});

describe('deadlines', () => {
  it('starts with the EU AI Act on 2026-12-02', () => {
    const d = nextDeadlines(4, '2026-11-28');
    expect(d).toHaveLength(4);
    expect(d[0].instrumentId).toBe('eu-ai-act');
    expect(d[0].date).toBe('2026-12-02');
    expect(d[0].count).toBe(d[0].obligationIds.length);
  });

  it('only returns dates after today and sorts them', () => {
    const d = nextDeadlines(50, '2026-11-28');
    expect(d.every((x) => x.date > '2026-11-28')).toBe(true);
    expect(d.map((x) => x.date)).toEqual(d.map((x) => x.date).sort());
    expect(nextDeadlines(0, '2026-11-28')).toEqual([]);
  });

  it('drops groups of a superseded instrument on or after its supersession', () => {
    const d = nextDeadlines(500, '2000-01-01').filter((x) => x.instrumentId === 'us-co-sb24-205');
    expect(d.every((x) => x.date < '2027-01-01')).toBe(true);
  });

  it.each(['2025-01-01', '2026-11-28', '2027-06-01', '2030-01-01'])(
    'lite matches full on %s',
    (today) => {
      const full = nextDeadlines(1000, today).map(({ obligationIds: _ids, ...rest }) => rest);
      expect(nextDeadlinesLite(1000, today)).toEqual(full);
      expect(nextDeadlinesLite(3, today)).toEqual(full.slice(0, 3));
    },
  );

  it('lite adapter exposes instruments without markets', () => {
    expect(instrumentsLite()).toHaveLength(12);
    const i = instrumentLite('eu-ai-act');
    expect(i?.shortName).toBe('EU AI Act');
    expect(i).not.toHaveProperty('markets');
    expect(instrumentLite('nope')).toBeUndefined();
  });
});
