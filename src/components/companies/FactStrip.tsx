import type { CSSProperties } from 'react';
import type { HeroFact } from './types';

/** Deciding facts as a real description list. Renders nothing for fewer than two facts. Shows at most four. */
export function FactStrip({ facts, label = 'Key facts' }: { facts?: HeroFact[]; label?: string }) {
  const list = (facts ?? []).slice(0, 4);
  if (list.length < 2) return null;
  return (
    <dl className="fc-fstrip" aria-label={label} style={{ '--fc-n': list.length } as CSSProperties}>
      {list.map((f) => (
        <div className="fc-fstat" key={f.label}>
          <dt>{f.label}</dt>
          <dd className="fc-fstat-value">{f.value}</dd>
          {f.note && <dd className="fc-fstat-note">{f.note}</dd>}
        </div>
      ))}
    </dl>
  );
}
