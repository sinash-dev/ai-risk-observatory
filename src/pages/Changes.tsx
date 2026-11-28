import { useEffect, useMemo, useState } from 'react';
import { Breadcrumbs } from '../components/Nav';
import { ReviewBadge } from '../components/ReviewBadge';
import { fmtDate } from '../data/site';
import { changes, byId, graphMeta, instruments } from '../lib/graph';
import type { GraphChange, GraphObligation } from '../lib/graph';
import { jurisdictionOptions, kindLabel, matchesJurisdiction, whatThisMeans } from '../lib/changeText';
import { todayUtc } from '../lib/graphCore';
import { useMarkGraphSeen } from '../lib/useGraphSeen';
import { BASE } from '../lib/util';

/** Lists longer than this start collapsed. */
const LONG_LIST = 5;

const obligationAnchor = (changeId: string, obligationId: string) => `${changeId}__${obligationId}`;

function Affected({ change, items }: { change: GraphChange; items: { o: GraphObligation; short: string }[] }) {
  if (!items.length) return null;
  const list = (
    <ul className="chg-ob">
      {items.map(({ o, short }) => (
        <li key={o.id} id={obligationAnchor(change.id, o.id)}>
          <b>{o.title}</b>
          <span className="small muted"> {short}{o.provisionRefs.length ? `, ${o.provisionRefs.join('; ')}` : ''}. </span>
          <a className="small" href={o.sourceUrl} target="_blank" rel="noopener noreferrer">Source<span className="sr-only"> for {o.title} (opens in a new tab)</span><span aria-hidden> ↗</span></a>
        </li>
      ))}
    </ul>
  );
  const heading = `Affected obligations (${items.length})`;
  if (items.length > LONG_LIST) {
    return <details className="chg-det"><summary>{heading}</summary>{list}</details>;
  }
  return <div className="chg-det"><h3 className="chg-h3">{heading}</h3>{list}</div>;
}

export default function Changes() {
  const meta = graphMeta();
  const changedBefore = useMarkGraphSeen();
  const [filter, setFilter] = useState('all');
  const today = todayUtc();

  const inst = useMemo(() => new Map(instruments().map((i) => [i.id, i])), []);
  const all = useMemo(() => changes(), []);
  const options = useMemo(() => jurisdictionOptions([...new Set(all.map((c) => inst.get(c.instrumentId)?.jurisdiction).filter((j): j is string => !!j))]), [all, inst]);
  const shown = all.filter((c) => matchesJurisdiction(inst.get(c.instrumentId)?.jurisdiction ?? '', filter));

  // the page loads late, so jump to a linked item (feed links use #<change id>) once it exists
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="wrap" style={{ padding: '30px 0 44px' }}>
      <div className="narrow stack">
        <Breadcrumbs trail={[{ label: 'About' }, { label: 'What changed' }]} />
        <h1>What changed</h1>
        {changedBefore && <p><span className="pill new-badge">Changed since your last visit</span></p>}
        <p className="lead">Changes to AI rules, newest first. The data comes from the operator’s AI Obligation Graph. Items that a person has not yet checked are labelled as drafts.</p>
        <p className="small muted">Graph version <span className="mono">{meta.graphVersion}</span>, data as of <time dateTime={meta.asOf}>{fmtDate(meta.asOf)}</time>. Feeds: <a href={`${BASE}changes.xml`}>RSS</a>, <a href={`${BASE}changes.json`}>JSON Feed</a>.</p>
        <div className="chg-filter">
          <label htmlFor="chg-j">Jurisdiction</label>
          <select id="chg-j" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {options.map((o) => <option key={o.value} value={o.value}>{o.indent ? '  ' : ''}{o.label}</option>)}
          </select>
          <p className="small muted" role="status" aria-live="polite">{shown.length === 1 ? '1 change shown' : `${shown.length} changes shown`}{filter !== 'all' ? ` of ${all.length}` : ''}.</p>
        </div>
      </div>
      <ol className="upd chg">
        {shown.map((c) => {
          const i = inst.get(c.instrumentId);
          const items = c.affects.flatMap((id) => {
            const r = byId(id);
            return r?.type === 'obligation' ? [{ o: r.item, short: inst.get(r.item.instrumentId)?.shortName ?? r.item.instrumentId }] : [];
          });
          return (
            <li key={c.id} id={c.id}>
              <span className="upd-dot" aria-hidden />
              <p className="small chg-meta">
                <time className="mono accent" dateTime={c.date}>{fmtDate(c.date)}</time>
                <span className="tag">{i?.shortName ?? c.instrumentId}</span>
                <span className="tag">{kindLabel(c.kind)}</span>
                <ReviewBadge status={c.review.status} />
              </p>
              <h2 className="upd-t">{c.title}</h2>
              <p className="muted">{c.summary}</p>
              <p className="chg-mean"><b>What this means:</b> {whatThisMeans(c, today)}</p>
              <Affected change={c} items={items} />
              <p className="small">
                <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer">Source<span className="sr-only"> for {c.title} (opens in a new tab)</span><span aria-hidden> ↗</span></a>
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
