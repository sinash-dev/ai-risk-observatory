import { RichText } from '../../../components/companies';
import { normaliseCells } from '../../../components/companies/logic';
import type { ComparisonContent } from '../../../components/companies/types';
import { useScrollable } from '../../../components/companies/useDeepLink';
import { Status, type StatusTone } from '../../../components/ui/Status';

/** The words in an availability cell ("**Available now.**", "**Early access.** ...") and the tone each gets. */
const TONES: Record<string, StatusTone> = { 'Available now': 'now', 'Early access': 'next' };

/** Splits "**Word.** rest" into the status word and the rest; null when the cell is not a status cell. */
export function splitStatus(cell: string): { word: string; tone: StatusTone; rest: string } | null {
  const m = /^\*\*([^*]+?)\.\*\*\s*([\s\S]*)$/.exec(cell);
  if (!m || !TONES[m[1]]) return null;
  return { word: m[1], tone: TONES[m[1]], rest: m[2] };
}

/**
 * The offers compared (V-08). Same table as `ComparisonTable` (same classes, same stacked cards on narrow
 * screens); the only difference is that the availability row shows the shared `Status` mark with its word.
 */
export function CompareOffers({ table }: { table: ComparisonContent }) {
  const { ref, tabIndex } = useScrollable<HTMLDivElement>();
  return (
    <div className="fc-cmp-box">
      <div className="fc-cmp-wrap" role="region" aria-label={table.caption} ref={ref} tabIndex={tabIndex}>
        <table className="fc-cmp" role="table">
          <caption>{table.caption}</caption>
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader" className="fc-cmp-corner"><span className="sr-only">{table.cornerLabel ?? 'Compare'}</span></th>
              {table.columns.map((c) => <th key={c} scope="col" role="columnheader">{c}</th>)}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {table.rows.map((r) => (
              <tr key={r.id ?? r.label} role="row">
                <th scope="row" role="rowheader">{r.label}</th>
                {normaliseCells(r.cells, table.columns.length).map((cell, n) => {
                  const st = r.id === 'availability' ? splitStatus(cell) : null;
                  return (
                    <td key={n} role="cell" data-label={table.columns[n]}>
                      {st ? <><Status tone={st.tone} label={st.word} />{st.rest && <> <RichText text={st.rest} inline /></>}</> : <RichText text={cell} inline />}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
