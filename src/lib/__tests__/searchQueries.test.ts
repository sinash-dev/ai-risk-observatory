import { describe, expect, it } from 'vitest';
import { MAX_CLAUSES, buildGroups, buildIndex, rankItems, type ResultGroup, type SearchItem } from '../searchIndex';

const items = buildIndex();
const rows = (q: string, all = false) => buildGroups(items, q, all).flatMap((g) => g.items);
const to = (...paths: string[]) => (r: SearchItem) => paths.includes(r.to);
const title = (re: RegExp) => (r: SearchItem) => re.test(r.title);

/** The 27 queries from the UX audit (lens 2, section 4): the expected page must be in the first two rows. */
const QUERIES: [string, (r: SearchItem) => boolean][] = [
  ['price', to('/pricing')],
  ['pricing', to('/pricing')],
  ['cost', to('/pricing')],
  ['fines', to('/rules/eu')],
  ['penalties', to('/rules/eu')],
  ['recruitment', (r) => r.to === '/sectors/employment' || r.to === '/model/cv'],
  ['hiring', (r) => r.to === '/sectors/employment' || r.to === '/model/cv'],
  ['employment', to('/sectors/employment')],
  ['CV', to('/model/cv')],
  ['high-risk deadline', to('/rules/eu')],
  ['omnibus', to('/rules/eu', '/changes')],
  ['deadline', to('/rules/eu', '/changes')],
  ['quote', to('/pricing')],
  ['free', to('/for-companies')],
  ['NDA', to('/for-companies')],
  ['legal advice', to('/for-companies', '/about')],
  ['what do I do first', to('/start')],
  ['GDPR', to('/rules/gdpr')],
  ['DPIA', title(/DPIA/i)],
  ['trust kit', to('/trust-kit')],
  ['api', to('/api')],
  ['assessment', to('/services/assessment')],
  ['register', to('/register')],
  ['start', to('/start')],
  ['conformity', (r) => /conformity/i.test(r.title) || r.to === '/rules/eu'],
  ['impact assessment', (r) => /impact assessment/i.test(r.title) || r.to === '/rules/eu'],
  ['changed', to('/changes')],
];

describe('search: the 27 audit queries', () => {
  it('has 27 queries', () => expect(QUERIES).toHaveLength(27));
  for (const [q, ok] of QUERIES) {
    it(`"${q}" finds its page in the first two rows`, () => {
      const first = rows(q).slice(0, 2);
      expect(first.some(ok), `got: ${first.map((r) => r.title).join(' | ')}`).toBe(true);
    });
  }
});

describe('search: ranking rules', () => {
  const groups = (q: string): ResultGroup[] => buildGroups(items, q);

  it('shows "Best match" first with one row, never repeated below', () => {
    const g = groups('credit');
    expect(g[0].label).toBe('Best match');
    expect(g[0].items).toHaveLength(1);
    const all = g.flatMap((x) => x.items);
    expect(new Set(all).size).toBe(all.length);
  });

  it('keeps the groups in the fixed order', () => {
    const order = ['Best match', 'Pages', 'Frameworks', 'Examples', 'Sector guides', 'Topics', 'Terms', 'Cases', 'Clauses'];
    for (const q of ['credit', 'assessment', 'data', 'risk', 'human oversight']) {
      const labels = groups(q).map((g) => g.label);
      expect(labels).toEqual(order.filter((l) => labels.includes(l)));
    }
  });

  it('shows at most 3 clauses and reports the rest, then all on request', () => {
    const g = groups('art.').find((x) => x.label === 'Clauses');
    expect(g).toBeDefined();
    expect(g!.items.length).toBeLessThanOrEqual(MAX_CLAUSES);
    expect(g!.hidden).toBeGreaterThan(0);
    const all = buildGroups(items, 'art.', true).find((x) => x.label === 'Clauses')!;
    expect(all.items.length).toBe(g!.items.length + g!.hidden);
    expect(all.hidden).toBe(0);
  });

  it('puts pages and guides ahead of clauses', () => {
    expect(rows('price')[0].to).toBe('/pricing');
    expect(rows('GDPR')[0].to).toBe('/rules/gdpr');
  });

  it('does not return fuzzy noise for a 3-letter query', () => {
    const r = rankItems(items, 'NDA');
    expect(r[0].to).toBe('/for-companies');
    for (const x of r) expect(`${x.title} ${x.keys} ${x.snippet} ${x.body ?? ''}`.toLowerCase()).toMatch(/(^|[^a-z0-9])nda/);
  });

  it('returns nothing for gibberish and for one letter', () => {
    expect(rows('zzzqxv')).toEqual([]);
    expect(rows('a')).toEqual([]);
  });

  it('indexes all six sector guides', () => {
    expect(items.filter((i) => i.type === 'Sector')).toHaveLength(6);
  });
});
