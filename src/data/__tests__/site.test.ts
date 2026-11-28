import { describe, expect, it } from 'vitest';
import { contactHref, fmtEur, PRICING } from '../site';

describe('contactHref', () => {
  it('prefers the form', () => {
    expect(contactHref('Assessment', { form: 'https://forms.example/x', email: 'a@b.c' })).toBe('https://forms.example/x');
  });
  it('falls back to mailto with an encoded subject', () => {
    expect(contactHref('AI Trust Kit & API', { form: '', email: 'a@b.c' })).toBe('mailto:a@b.c?subject=AI%20Trust%20Kit%20%26%20API');
  });
  it('returns null when nothing is set', () => {
    expect(contactHref('x', { form: '', email: '' })).toBeNull();
  });
});

describe('pricing', () => {
  it('formats euro prices', () => {
    expect(fmtEur(PRICING.assessmentFrom)).toBe('€3,000');
    expect(fmtEur(PRICING.trustKitKeepCurrentMonthly)).toBe('€199');
  });
});
