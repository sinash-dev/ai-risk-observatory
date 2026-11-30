/** Pure logic behind the interactive kit components, kept apart so it can be unit tested without a DOM. */
import { stripRich } from './rich';
import type { FaqItem } from './types';

export const ALL_CATEGORIES = 'All';

/** Lower-case, hyphenated, ASCII-safe slug. */
export function slugify(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** DOM id and URL fragment of an FAQ item: "faq-<slug>". */
export const faqAnchor = (id: string): string => `faq-${slugify(id)}`;

/** Categories in order of first appearance. */
export function faqCategories(items: FaqItem[]): string[] {
  const seen: string[] = [];
  for (const i of items) if (!seen.includes(i.category)) seen.push(i.category);
  return seen;
}

/** Items matching every word of the query (in question, answer or category) and the chosen category. */
export function filterFaq(items: FaqItem[], opts: { query?: string; category?: string }): FaqItem[] {
  const words = (opts.query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const cat = opts.category && opts.category !== ALL_CATEGORIES ? opts.category : null;
  return items.filter((i) => {
    if (cat && i.category !== cat) return false;
    if (!words.length) return true;
    const hay = `${i.q} ${stripRich(i.a)} ${i.category}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** The item a URL fragment ("#faq-some-id") points at, if any. */
export function faqFromHash(hash: string, items: FaqItem[]): FaqItem | undefined {
  const h = hash.replace(/^#/, '');
  if (!h.startsWith('faq-')) return undefined;
  let decoded = h;
  try { decoded = decodeURIComponent(h); } catch { /* keep raw */ }
  return items.find((i) => faqAnchor(i.id) === decoded);
}

/** "12 questions", "3 of 12 questions", "No questions match". */
export function faqCountLabel(shown: number, total: number): string {
  if (shown === 0) return 'No questions match';
  const noun = (n: number) => (n === 1 ? 'question' : 'questions');
  return shown === total ? `${total} ${noun(total)}` : `${shown} of ${total} ${noun(total)}`;
}

export function toggleId(open: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(open);
  if (next.has(id)) next.delete(id); else next.add(id);
  return next;
}

/** Open every id in `ids`, or close them all when they are already all open. Ids outside `ids` keep their state. */
export function toggleAll(open: ReadonlySet<string>, ids: string[]): Set<string> {
  const allOpen = ids.length > 0 && ids.every((i) => open.has(i));
  const next = new Set(open);
  for (const i of ids) { if (allOpen) next.delete(i); else next.add(i); }
  return next;
}

export const allOpen = (open: ReadonlySet<string>, ids: string[]): boolean => ids.length > 0 && ids.every((i) => open.has(i));

/** Fragment of a process step, "<prefix>-<id>". */
export const stepAnchor = (prefix: string, id: string): string => `${prefix}-${slugify(id)}`;
