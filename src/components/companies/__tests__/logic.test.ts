import { describe, expect, it } from 'vitest';
import { classifyHref, parseRich, stripRich } from '../rich';
import { ALL_CATEGORIES, allOpen, faqAnchor, faqCategories, faqCountLabel, faqFromHash, filterFaq, slugify, stepAnchor, toggleAll, toggleId } from '../logic';
import type { FaqItem } from '../types';

const items: FaqItem[] = [
  { id: 'legal-advice', q: 'Is this legal advice?', a: 'No. See [pricing](/pricing) for **scope**.', category: 'Basics' },
  { id: 'who-reviews', q: 'Who reviews the report?', a: 'A person reviews every report.\n\n- Step one\n- Step two', category: 'Process' },
  { id: 'price', q: 'What does it cost?', a: 'It depends on the number of systems.', category: 'Price' },
  { id: 'nda', q: 'Can we sign an NDA?', a: 'Yes, before you share details.', category: 'Process' },
];

describe('rich text parser', () => {
  it('splits paragraphs and lists', () => {
    const b = parseRich('One line\nsame paragraph\n\n- a\n- b\n\nLast');
    expect(b.map((x) => x.k)).toEqual(['p', 'ul', 'p']);
    expect(b[0]).toMatchObject({ k: 'p', inlines: [{ k: 'text', v: 'One line same paragraph' }] });
    expect(b[1]).toMatchObject({ k: 'ul' });
  });
  it('parses links, bold and code', () => {
    const [p] = parseRich('Read [the guide](/basics) and **note** `x`.');
    expect(p.k).toBe('p');
    const kinds = (p as { inlines: { k: string }[] }).inlines.map((i) => i.k);
    expect(kinds).toEqual(['text', 'a', 'text', 'b', 'text', 'code', 'text']);
  });
  it('allows a link inside bold', () => {
    const [p] = parseRich('**[x](/y)**');
    expect(JSON.stringify(p)).toContain('"k":"a"');
  });
  it('classifies hrefs and rejects unsafe ones', () => {
    expect(classifyHref('/pricing')).toBe('internal');
    expect(classifyHref('#faq-x')).toBe('anchor');
    expect(classifyHref('https://example.org/a')).toBe('external');
    for (const bad of ['javascript:alert(1)', '//evil.example', 'mailto:a@b.c', 'ftp://x']) expect(classifyHref(bad)).toBe('invalid');
  });
  it('keeps the label of an unsafe link as plain text', () => {
    expect(stripRich('[click](javascript:x)')).toBe('click');
  });
  it('strips markup for search', () => {
    expect(stripRich(items[0].a)).toBe('No. See pricing for scope.');
    expect(stripRich(items[1].a)).toContain('Step two');
  });
});

describe('faq logic', () => {
  it('slugifies and builds anchors', () => {
    expect(slugify('Is it  legal advice?')).toBe('is-it-legal-advice');
    expect(faqAnchor('Who Reviews')).toBe('faq-who-reviews');
  });
  it('lists categories in order of first appearance', () => {
    expect(faqCategories(items)).toEqual(['Basics', 'Process', 'Price']);
  });
  it('returns everything with no filter', () => {
    expect(filterFaq(items, {})).toHaveLength(4);
    expect(filterFaq(items, { query: '  ', category: ALL_CATEGORIES })).toHaveLength(4);
  });
  it('filters by category', () => {
    expect(filterFaq(items, { category: 'Process' }).map((i) => i.id)).toEqual(['who-reviews', 'nda']);
  });
  it('searches question, answer text (markup ignored) and category, all words required', () => {
    expect(filterFaq(items, { query: 'legal' }).map((i) => i.id)).toEqual(['legal-advice']);
    expect(filterFaq(items, { query: 'scope' }).map((i) => i.id)).toEqual(['legal-advice']);
    expect(filterFaq(items, { query: 'step TWO' }).map((i) => i.id)).toEqual(['who-reviews']);
    expect(filterFaq(items, { query: 'person price' })).toHaveLength(0);
    expect(filterFaq(items, { query: 'process', category: 'Process' })).toHaveLength(2);
  });
  it('combines query and category', () => {
    expect(filterFaq(items, { query: 'nda', category: 'Price' })).toHaveLength(0);
    expect(filterFaq(items, { query: 'nda', category: 'Process' }).map((i) => i.id)).toEqual(['nda']);
  });
  it('resolves a deep link even when the item would be filtered out', () => {
    expect(faqFromHash('#faq-price', items)?.id).toBe('price');
    expect(faqFromHash('faq-nda', items)?.id).toBe('nda');
    expect(faqFromHash('#faq-nope', items)).toBeUndefined();
    expect(faqFromHash('#other', items)).toBeUndefined();
    expect(faqFromHash('#faq-%E0%A4%A', items)).toBeUndefined();
    // the item exists regardless of the active filter, so a link can always clear the filter and open it
    expect(filterFaq(items, { query: 'zzz' })).toHaveLength(0);
    expect(faqFromHash('#faq-price', items)).toBeDefined();
  });
  it('labels the count', () => {
    expect(faqCountLabel(4, 4)).toBe('4 questions');
    expect(faqCountLabel(1, 1)).toBe('1 question');
    expect(faqCountLabel(2, 4)).toBe('2 of 4 questions');
    expect(faqCountLabel(0, 4)).toBe('No questions match');
  });
});

describe('open-state helpers', () => {
  it('toggles one id without mutating', () => {
    const a = new Set(['x']);
    const b = toggleId(a, 'y');
    expect([...a]).toEqual(['x']);
    expect([...b].sort()).toEqual(['x', 'y']);
    expect([...toggleId(b, 'x')]).toEqual(['y']);
  });
  it('expands all, then collapses all, leaving other ids alone', () => {
    const opened = toggleAll(new Set(['other']), ['a', 'b']);
    expect([...opened].sort()).toEqual(['a', 'b', 'other']);
    expect(allOpen(opened, ['a', 'b'])).toBe(true);
    const closed = toggleAll(opened, ['a', 'b']);
    expect([...closed]).toEqual(['other']);
    expect(allOpen(closed, [])).toBe(false);
  });
  it('builds step anchors', () => {
    expect(stepAnchor('step', 'Intro Call')).toBe('step-intro-call');
  });
});
