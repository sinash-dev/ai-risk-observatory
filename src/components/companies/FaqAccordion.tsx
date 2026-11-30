import { useEffect, useId, useMemo, useState } from 'react';
import { Icon } from './icons';
import { ALL_CATEGORIES, allOpen, faqAnchor, faqCategories, faqCountLabel, faqFromHash, filterFaq, toggleAll, toggleId } from './logic';
import { RichText } from './RichText';
import type { FaqItem } from './types';

/**
 * Searchable, filterable FAQ. Each question is an h3 containing a disclosure button; answers are
 * collapsed with `hidden`, so the text stays in the DOM and prints expanded. Items have anchors
 * `#faq-<id>`: a deep link (on first load or on hashchange) clears the filters, opens the item and scrolls to it.
 */
export function FaqAccordion({ items, label = 'Frequently asked questions' }: { items: FaqItem[]; label?: string }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [jump, setJump] = useState<string | null>(null);
  const uid = useId();
  const categories = useMemo(() => faqCategories(items), [items]);
  const shown = useMemo(() => filterFaq(items, { query, category }), [items, query, category]);
  const shownIds = shown.map((i) => i.id);
  const everyOpen = allOpen(open, shownIds);

  useEffect(() => {
    const fromHash = () => {
      const item = faqFromHash(location.hash, items);
      if (!item) return;
      setQuery('');
      setCategory(ALL_CATEGORIES);
      setOpen((o) => new Set(o).add(item.id));
      setJump(item.id);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [items]);

  useEffect(() => {
    if (!jump) return;
    const el = document.getElementById(faqAnchor(jump));
    if (el) {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      el.querySelector<HTMLElement>('button.fc-faq-btn')?.focus({ preventScroll: true });
    }
    setJump(null);
  }, [jump]);

  const filtering = query.trim() !== '' || category !== ALL_CATEGORIES;
  const clear = () => { setQuery(''); setCategory(ALL_CATEGORIES); };

  return (
    <div className="fc-faq">
      <div className="fc-faq-tools no-print">
        <div className="fc-search">
          <label htmlFor={`${uid}-q`} className="sr-only">Search the questions</label>
          <Icon name="search" size={18} className="fc-search-ico" />
          <input id={`${uid}-q`} type="search" value={query} placeholder="Search the questions" autoComplete="off" onChange={(e) => setQuery(e.target.value)} />
        </div>
        {categories.length > 1 && (
          <div className="fc-chips" role="group" aria-label="Filter by topic">
            {[ALL_CATEGORIES, ...categories].map((c) => (
              <button key={c} type="button" className="fc-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
        )}
        <div className="fc-faq-row">
          <p className="small muted" role="status" aria-live="polite">{faqCountLabel(shown.length, items.length)}</p>
          <div className="co-actions">
            {filtering && <button type="button" className="btn" onClick={clear}>Clear filters</button>}
            {shown.length > 0 && (
              <button type="button" className="btn fc-expand" onClick={() => setOpen(toggleAll(open, shownIds))}>
                {everyOpen ? 'Collapse all' : 'Expand all'}
              </button>
            )}
          </div>
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="fc-faq-none">No question matches your search. Try fewer words, or clear the filters.</p>
      ) : (
        <ul className="fc-faq-list" aria-label={label}>
          {shown.map((i) => {
            const isOpen = open.has(i.id);
            const panel = `${uid}-${i.id}`;
            return (
              <li key={i.id} id={faqAnchor(i.id)} className="fc-faq-item">
                <h3>
                  <button type="button" className="fc-faq-btn" aria-expanded={isOpen} aria-controls={panel} onClick={() => setOpen(toggleId(open, i.id))}>
                    <span>{i.q}</span>
                    <Icon name="chevron" size={20} className="fc-chev" />
                  </button>
                </h3>
                <div id={panel} className="fc-panel fc-faq-a" hidden={!isOpen}>
                  <RichText text={i.a} />
                  <p className="small muted fc-faq-meta no-print">
                    {i.category} · <a href={`#${faqAnchor(i.id)}`}>Link to this answer<span className="sr-only">: {i.q}</span></a>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
