import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { STEPS } from '../../../data/companies/assessment';
import { OFFERS, OFFER_COLUMNS } from '../../../data/companies/hub';
import { offerTiles } from '../../../pages/company/hub/offerTiles';
import { HowWeKnowEntries } from '../HowWeKnow';
import { OfferTiles } from '../OfferTiles';
import { ProcessStrip, stripNodes } from '../ProcessStrip';
import { ProcessTimeline } from '../ProcessTimeline';
import { stepAnchor } from '../logic';

const r = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe('ProcessStrip', () => {
  it('has one node per step, in order, each linking to the step anchor', () => {
    const nodes = stripNodes(STEPS, 'proc');
    expect(nodes.map((n) => n.id)).toEqual(STEPS.map((s) => s.id));
    expect(nodes.map((n) => n.who)).toEqual(STEPS.map((s) => s.who));
    const html = r(h(ProcessStrip, { steps: STEPS, idPrefix: 'proc', label: 'Steps, overview' }));
    for (const s of STEPS) {
      expect(html).toContain(`href="#${stepAnchor('proc', s.id)}"`);
      expect(html).toContain(s.title.replace(/'/g, '&#x27;'));
    }
    expect(html).toContain('pth--seq');
    expect(html).toContain('pth--h');
    expect(html).toContain('aria-label="Steps, overview"');
  });
  it('shows who does each step as a word, not only an icon', () => {
    const html = r(h(ProcessStrip, { steps: STEPS, idPrefix: 'proc', label: 'x' }));
    for (const w of new Set(STEPS.map((s) => ({ you: 'You', us: 'Us', together: 'Together' })[s.who]))) expect(html).toContain(`${w}</span>`);
  });
  it('takes a meta line per step (the trust kit puts its group name there)', () => {
    const html = r(h(ProcessStrip, { steps: STEPS.slice(0, 2), idPrefix: 'x', label: 'x', meta: (n) => (n === 0 ? 'Set up' : 'Answer') }));
    expect(html).toContain('Set up');
    expect(html).toContain('Answer');
  });
  it('replaces the old overview list in the timeline: one strip, the list below it unchanged', () => {
    const html = r(h(ProcessTimeline, { steps: STEPS, idPrefix: 'proc', label: 'Process steps' }));
    expect(html).not.toContain('fc-overview');
    expect(html.match(/pth--seq/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Process steps, overview"');
    expect(html.match(/class="fc-step"/g)).toHaveLength(STEPS.length);
  });
  it('is left out when overview is off (a short group)', () => {
    const html = r(h(ProcessTimeline, { steps: STEPS, overview: false }));
    expect(html).not.toContain('pth--seq');
  });
});

describe('OfferTiles', () => {
  it('shows name, status and price line from the hub data, one link per offer', () => {
    const tiles = offerTiles();
    expect(tiles.map((t) => t.id)).toEqual(OFFER_COLUMNS.map((c) => c.id));
    const html = r(h(OfferTiles, { tiles, label: 'x' }));
    for (const c of OFFER_COLUMNS) {
      const o = OFFERS[c.id];
      expect(html).toContain(o.name);
      expect(html).toContain(c.price.value);
      if (c.price.unit) expect(html).toContain(c.price.unit);
      expect(html).toContain(o.to.replace(/^\//, ''));
    }
    expect(html.match(/<li /g)).toHaveLength(3);
    expect(html).toContain('Available now');
    expect(html).toContain('Early access');
  });
  it('can leave out the note, and never computes or scales anything', () => {
    const tiles = offerTiles({ note: false });
    expect(tiles.every((t) => t.note === undefined)).toBe(true);
    const html = r(h(OfferTiles, { tiles, label: 'x' }));
    expect(html).not.toMatch(/style=/);
  });
});

describe('HowWeKnow ladder', () => {
  it('adds the three review levels as a ladder, with no level marked as current', () => {
    const html = r(h(HowWeKnowEntries, { facts: { version: '2026.11.0', asOf: '2026-11-27', instruments: 12 } }));
    for (const l of ['Draft', 'Human reviewed', 'Expert verified']) expect(html).toContain(`<b class="rvl-name">${l}</b>`);
    expect(html).not.toContain('rvl-li--now');
    expect(html).not.toContain('(current level)');
  });
});
