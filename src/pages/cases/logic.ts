/** Pure helpers for the case library. */

/** A stable, readable fragment for a case, made from its title ("Moffatt v. Air Canada" becomes "moffatt-v-air-canada"). */
export function caseAnchor(title: string): string {
  const slug = title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `case-${slug || 'item'}`;
}

/* ------------------------------------------------------------------ filters and counts */

/** The case fields the filters read. `Case` from the data file fits; tests use small stand-ins. */
export interface FilterableCase { harms: readonly string[]; family: string; sector: string; jur: string; type: string; y: number }

export interface CaseFilters { harm: string; family: string; sector: string; jur: string; type: string; from: number; to: number }
export type FilterDim = keyof CaseFilters;

/** One case against the filters. `skip` leaves one dimension out, so a facet can count what each of its bars would show. */
export function passes(c: FilterableCase, f: CaseFilters, skip?: 'harm' | 'jur' | 'years'): boolean {
  return (skip === 'harm' || f.harm === 'all' || c.harms.includes(f.harm))
    && (f.family === 'all' || c.family === f.family)
    && (f.sector === 'all' || c.sector === f.sector)
    && (skip === 'jur' || f.jur === 'all' || c.jur === f.jur)
    && (f.type === 'all' || c.type === f.type)
    && (skip === 'years' || (c.y >= f.from && c.y <= f.to));
}

export function applyFilters<T extends FilterableCase>(cases: readonly T[], f: CaseFilters): T[] {
  return cases.filter((c) => passes(c, f));
}

/** Count of cases per harm, under every filter except the harm filter. A case with two harms counts once under each, so the bars do not add up to the total. */
export function harmCounts(cases: readonly FilterableCase[], f: CaseFilters, keys: readonly string[]): number[] {
  const set = cases.filter((c) => passes(c, f, 'harm'));
  return keys.map((k) => set.filter((c) => c.harms.includes(k)).length);
}

/** Count of cases per place, under every filter except the place filter. */
export function jurCounts(cases: readonly FilterableCase[], f: CaseFilters, keys: readonly string[]): number[] {
  const set = cases.filter((c) => passes(c, f, 'jur'));
  return keys.map((k) => set.filter((c) => c.jur === k).length);
}

export interface YearBucket { from: number; to: number; label: string }

/**
 * Buckets of `size` years from `min` to `max`. A last bucket shorter than `size - 1` years joins the one before,
 * so the final bucket may hold one year more than the others; each label names its exact years.
 */
export function yearBuckets(min: number, max: number, size = 5): YearBucket[] {
  const out: YearBucket[] = [];
  for (let a = min; a <= max; a += size) out.push({ from: a, to: Math.min(max, a + size - 1), label: '' });
  if (out.length > 1) {
    const last = out[out.length - 1];
    if (last.to - last.from + 1 < size - 1) { out[out.length - 2].to = last.to; out.pop(); }
  }
  return out.map((b) => ({ ...b, label: b.from === b.to ? `${b.from}` : `${b.from}–${b.to}` }));
}

/** Count of cases per year bucket, under every filter except the year range. */
export function bucketCounts(cases: readonly FilterableCase[], f: CaseFilters, buckets: readonly YearBucket[]): number[] {
  const set = cases.filter((c) => passes(c, f, 'years'));
  return buckets.map((b) => set.filter((c) => c.y >= b.from && c.y <= b.to).length);
}

/** Bar size in pixels: proportional to the count against a fixed top (`of`), at least `floor` for any non-zero count, 0 for none. */
export function barSize(count: number, of: number, max: number, floor = 3): number {
  if (count <= 0 || of <= 0) return 0;
  return Math.max(floor, Math.round((count / of) * max));
}

/** "1 case" or "12 cases". */
export const casesWord = (n: number) => `${n} ${n === 1 ? 'case' : 'cases'}`;

/* ------------------------------------------------------------------ timeline */

export interface YearColumn<T> { year: number; items: T[] }

/** One column for every year from `min` to `max`, including years without a case, so the axis is proportional. Items keep their order. */
export function yearColumns<T extends { y: number }>(cases: readonly T[], min: number, max: number): YearColumn<T>[] {
  const out: YearColumn<T>[] = [];
  for (let y = min; y <= max; y++) out.push({ year: y, items: cases.filter((c) => c.y === y) });
  return out;
}

/** The tallest stack of dots in any year; the plot is as tall as this against the full set, so it does not change height when filters change. */
export function tallestStack(cases: readonly { y: number }[]): number {
  const n = new Map<number, number>();
  for (const c of cases) n.set(c.y, (n.get(c.y) ?? 0) + 1);
  return Math.max(0, ...n.values());
}

/** Next dot for an arrow key in a flat list in time order: right and down go on, left and up go back, Home and End jump. Null when the key does nothing. */
export function stepIndex(key: string, i: number, n: number): number | null {
  switch (key) {
    case 'ArrowRight': case 'ArrowDown': return i < n - 1 ? i + 1 : null;
    case 'ArrowLeft': case 'ArrowUp': return i > 0 ? i - 1 : null;
    case 'Home': return n > 0 ? 0 : null;
    case 'End': return n > 0 ? n - 1 : null;
    default: return null;
  }
}
