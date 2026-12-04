import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Contrast of every colour token pair in the one light theme; values are read from the CSS, not copied.
const src = join(__dirname, '../..');
const css = readFileSync(join(src, 'styles/01-tokens.css'), 'utf8').replace(/\r\n/g, '\n');
const block = (start: string) => {
  const i = css.indexOf(start);
  expect(i, start).toBeGreaterThanOrEqual(0);
  return css.slice(i, css.indexOf('}', i));
};
const read = (b: string) => Object.fromEntries([...b.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [m[1], m[2].toLowerCase()]));
const t: Record<string, string> = read(block(':root {'));
/** figure panels re-declare --paper2 a shade deeper */
const figurePaper2 = read(block('.figure {')).paper2;

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const atLeast = (fg: string, bg: string, min: number) => {
  expect(fg && bg, 'token is set').toBeTruthy();
  expect(ratio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
};

// page, cards, insets, figure panels and the insets inside a figure
const SURFACES: [string, string][] = [['bg', t.bg], ['paper', t.paper], ['paper2', t.paper2], ['stage-void', t['stage-void']], ['figure paper2', figurePaper2]];
// text 4.5:1
const TEXT = ['ink', 'ink-head', 'ink2', 'text', 'muted', 'dim', 'accent', 'focus', 'rubric', 'accent-hover', 'good', 'bad'];
const FAMILY = ['tier-classical', 'tier-deep', 'tier-genai', 'tier-agentic', 'c-tier-classical', 'c-tier-deep', 'c-tier-genai', 'c-tier-agentic'];
// harm, level, stage and status data colours are also used as words, so they are held to the text level
const DATA = [
  'c-severe', 'c-high', 'c-mid', 'c-low', 'c-info', 'c-neutral', 'c-soft',
  'c-risk-fairness', 'c-risk-robustness', 'c-risk-transparency', 'c-risk-privacy', 'c-risk-security', 'c-risk-safety', 'c-risk-accountability', 'c-risk-misuse',
  'c-level-high', 'c-level-medium', 'c-level-low', 'c-s1', 'c-s2', 'c-s3', 'c-s4', 'c-pill-met', 'c-pill-partly', 'c-pill-not', 'c-xw2', 'c-xw3',
];
// borders, rings and marks that carry meaning 3:1 (never used as words)
const MARKS = ['line-strong', 'accent-tint', 'stage-glow', 'c-xw1'];
// a word on a solid fill of one of these
const FILLS = ['accent', 'accent-hover', 'good', 'bad', 'rubric', 'tier-classical', 'tier-deep', 'tier-genai', 'tier-agentic', 'c-severe', 'c-high', 'c-mid', 'c-low', 'c-info', 'c-neutral'];
const PAIRS: [string, string][] = [
  ['status-now-ink', 'status-now-bg'], ['status-next-ink', 'status-next-bg'], ['status-check-ink', 'status-check-bg'], ['status-none-ink', 'status-none-bg'], ['draft-ink', 'draft-bg'],
  ['ink', 'status-now-bg'], ['ink', 'status-next-bg'], ['ink', 'status-check-bg'], ['ink', 'draft-bg'],
];

describe('colour tokens of the light theme (spec 4.1)', () => {
  for (const [name, bg] of SURFACES) {
    describe(`on ${name}`, () => {
      it.each([...TEXT, ...FAMILY, ...DATA])('%s is at least 4.5:1', (fg) => atLeast(t[fg], bg, 4.5));
      it.each(MARKS)('%s is at least 3:1', (fg) => atLeast(t[fg], bg, 3));
    });
  }
  it.each(PAIRS)('%s on %s is at least 4.5:1', (fg, bg) => atLeast(t[fg], t[bg], 4.5));
  it.each(FILLS)('on-accent on %s is at least 4.5:1', (bg) => atLeast(t['on-accent'], t[bg], 4.5));

  it('the page and the cards are pure white', () => {
    expect(t.bg).toBe('#ffffff');
    expect(t.paper).toBe('#ffffff');
  });
  it('matches the computed values', () => {
    expect(ratio(t.ink, t.bg)).toBeCloseTo(18.72, 1);
    expect(ratio(t.muted, t.bg)).toBeCloseTo(8.81, 1);
    expect(ratio(t.accent, t.bg)).toBeCloseTo(6.7, 1);
    expect(ratio(t.rubric, t.bg)).toBeCloseTo(5.85, 1);
    expect(ratio(t['line-strong'], t.paper2)).toBeCloseTo(3.98, 1);
    expect(ratio(t['status-next-ink'], t['status-next-bg'])).toBeCloseTo(7.23, 1);
  });
});

describe('there is one theme', () => {
  const sheets = (readdirSync(src, { recursive: true }) as string[]).filter((f) => f.endsWith('.css'));
  it('finds the style sheets', () => expect(sheets.length).toBeGreaterThan(20));
  it('no style sheet has a dark theme block, a theme selector or a dark colour scheme', () => {
    const found = sheets.filter((f) => /data-theme|prefers-color-scheme|color-scheme\s*:\s*(?:only\s+)?dark/.test(readFileSync(join(src, f), 'utf8')));
    expect(found).toEqual([]);
  });
  it('the page declares a light colour scheme and sets no theme attribute', () => {
    expect(css).toMatch(/color-scheme:\s*light;/);
    expect(readFileSync(join(src, '../index.html'), 'utf8')).not.toMatch(/data-theme|prefers-color-scheme/);
  });
});
