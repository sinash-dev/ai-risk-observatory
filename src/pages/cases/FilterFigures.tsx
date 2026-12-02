import { useMemo, type CSSProperties } from 'react';
import { CASES } from '../../data/cases';
import { RISK_BY_KEY } from '../../data/risks';
import type { RiskKey } from '../../data/types';
import { barSize, bucketCounts, harmCounts, jurCounts, yearBuckets, type CaseFilters } from './logic';
import './filter-figures.css';

const BAR_PX = 40;

interface Bar { key: string; label: string; count: number; color?: string; on: boolean; onClick: () => void }

/** One small multiple: a row of vertical bars with their counts, every bar a button named by its label and count. */
function Figure({ title, hint, bars, top, kind }: { title: string; hint: string; bars: Bar[]; top: number; kind: string }) {
  return (
    <div className={`csf-fig csf-fig--${kind}`} style={{ "--n": bars.length } as CSSProperties} role="group" aria-label={title}>
      <span className="label csf-fig-t">{title}</span>
      <div className="csf-fig-scroll scroll-x" tabIndex={0} role="region" aria-label={`${title}, ${hint}`}>
        <div className="csf-fig-bars">
          {bars.map((b) => (
            <button key={b.key} type="button" className={`csf-bar${b.on ? ' on' : ''}`} aria-pressed={b.on} onClick={b.onClick}>
              <span className="csf-bar-n">{b.count}</span>
              <span className="csf-bar-track" aria-hidden="true">
                <span className="csf-bar-fill" style={{ blockSize: barSize(b.count, top, BAR_PX), background: b.color }} />
              </span>
              <span className="csf-bar-l">{b.label}</span>
              <span className="sr-only"> {b.count === 1 ? 'case' : 'cases'}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Three small multiples over the filter chips: cases by span of years, by harm and by place. Counts only.
 * They read and write the same filter state as the chips and the slider. Each bar counts the cases that pass every
 * filter except its own row's, so a bar shows what picking it would leave. A harm count and a place count can be larger
 * than the result count because a case can name two or three harms.
 */
export function FilterFigures({ filters, harms, jurs, min, max, setHarm, setJur, setRange }: {
  filters: CaseFilters;
  harms: RiskKey[];
  jurs: string[];
  min: number;
  max: number;
  setHarm: (v: RiskKey | 'all') => void;
  setJur: (v: string | 'all') => void;
  setRange: (from: number, to: number) => void;
}) {
  const buckets = useMemo(() => yearBuckets(min, max), [min, max]);
  // Fixed tops: the biggest count each row can have with no filter, so a bar shrinks as filters narrow the set.
  const open: CaseFilters = { harm: 'all', family: 'all', sector: 'all', jur: 'all', type: 'all', from: min, to: max };
  const tops = useMemo(() => ({
    years: Math.max(0, ...bucketCounts(CASES, open, buckets)),
    harm: Math.max(0, ...harmCounts(CASES, open, harms)),
    jur: Math.max(0, ...jurCounts(CASES, open, jurs)),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [buckets, harms, jurs, min, max]);

  const yc = bucketCounts(CASES, filters, buckets);
  const hc = harmCounts(CASES, filters, harms);
  const jc = jurCounts(CASES, filters, jurs);

  const yearBars: Bar[] = buckets.map((b, i) => {
    const on = filters.from === b.from && filters.to === b.to;
    return { key: b.label, label: b.label, count: yc[i], on, onClick: () => (on ? setRange(min, max) : setRange(b.from, b.to)) };
  });
  const harmBars: Bar[] = harms.map((k, i) => ({ key: k, label: RISK_BY_KEY[k].short, count: hc[i], color: RISK_BY_KEY[k].color, on: filters.harm === k, onClick: () => setHarm(filters.harm === k ? 'all' : k) }));
  const jurBars: Bar[] = jurs.map((j, i) => ({ key: j, label: j, count: jc[i], on: filters.jur === j, onClick: () => setJur(filters.jur === j ? 'all' : j) }));

  return (
    <div className="csf-figs" role="group" aria-label="Case counts. Pick a bar to filter.">
      <Figure title="Cases by year" hint="scrolls sideways" bars={yearBars} top={tops.years} kind="years" />
      <Figure title="Cases by harm" hint="scrolls sideways" bars={harmBars} top={tops.harm} kind="harm" />
      <Figure title="Cases by place" hint="scrolls sideways" bars={jurBars} top={tops.jur} kind="jur" />
    </div>
  );
}
