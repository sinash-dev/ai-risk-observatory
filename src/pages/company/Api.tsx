import { useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  CtaBand, DeliverablesList, FaqAccordion, GraphMissingNote, NotLegalAdvice, OfferHero, OfferPage, OfferSection, ProcessTimeline,
  RichText, SampleOutputFrame, SoundsLikeYou, StoryCard,
} from '../../components/companies';
import { DataModelDiagram, VersionTimeline } from '../../components/companies/viz';
import { useDemo } from '../../components/companies/viz/useDemo';
import { ReviewBadge } from '../../components/ReviewBadge';
import { fmtDate } from '../../data/site';
import {
  ACCESS, ACCESS_LABEL, BAND, CALLS, COVERAGE, DATA, FAQ, FAQ_SECTION, FORMATS, HERO, NLA_NOTE, SOUNDS, STEPS, STORY, STORY_SECTION, TERMS, TOC, TRAIL, UPDATES, UPDATES_FRAME, WHO,
} from '../../data/companies/api';
import { API_DISCLAIMER } from '../../lib/companiesDemo';
import type { ApiExample, Demo, Json } from '../../lib/companiesDemo';
import { reviewLabel } from '../../lib/graphCore';
import './api.css';

/* ---------------------------------------------------------------- pure helpers (tested) */

/** Removes null and undefined values, so a sample never shows an empty field. */
export function cleanJson(v: unknown): Json | undefined {
  if (v === null || v === undefined) return undefined;
  if (Array.isArray(v)) return v.map((x) => cleanJson(x)).filter((x): x is Json => x !== undefined);
  if (typeof v === 'object') {
    const out: { [k: string]: Json } = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      const c = cleanJson(x);
      if (c !== undefined) out[k] = c;
    }
    return out;
  }
  if (typeof v === 'number' && !Number.isFinite(v)) return undefined;
  return v as Json;
}

/** Pretty-printed JSON, two spaces, without null or undefined. */
export function prettyJson(v: unknown): string {
  return JSON.stringify(cleanJson(v) ?? {}, null, 2);
}

/** The request as text: the request line, the headers, and for a POST the body. */
export function requestText(ex: Pick<ApiExample, 'method' | 'path' | 'body'>, headers: readonly string[], bodyHeader: string): string {
  const lines = [`${ex.method} ${ex.path}`, ...headers];
  if (ex.body !== undefined) lines.push(bodyHeader, '', prettyJson(ex.body));
  return lines.join('\n');
}

/** Which tab a key press moves to, or null when the key does nothing. Arrow keys wrap. */
export function nextTab(key: string, current: number, count: number, rtl = false): number | null {
  if (count <= 0) return null;
  const fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  switch (key) {
    case fwd: case 'ArrowDown': return (current + 1) % count;
    case back: case 'ArrowUp': return (current - 1 + count) % count;
    case 'Home': return 0;
    case 'End': return count - 1;
    default: return null;
  }
}

function at(v: Json | undefined, path: string[]): Json | undefined {
  let cur: Json | undefined = v;
  for (const k of path) {
    if (cur === undefined || typeof cur !== 'object' || Array.isArray(cur)) return undefined;
    cur = (cur as { [k: string]: Json })[k];
  }
  return cur;
}

/** Notes built from the live response, so they quote real numbers and dates. The disclaimer is shown elsewhere. */
export function liveNotes(id: string, demo: Demo, ex: ApiExample): string[] {
  const out: string[] = [];
  if (id === 'list') {
    const returned = at(ex.response, ['page', 'returned']);
    const total = at(ex.response, ['page', 'total']);
    if (typeof returned === 'number' && typeof total === 'number') out.push(`This response shows ${returned} of ${total} matching duties. The rest come on the next page.`);
  } else if (id === 'applicability') {
    out.push(`For this profile the graph returns ${demo.obligations.length} applicable duties: ${demo.inEffectCount} in effect and ${demo.upcomingCount} upcoming on ${fmtDate(demo.today)}. The response lists only a few.`);
  } else if (id === 'change') {
    const m = demo.movedDate;
    if (m) out.push(`Event ${m.changeId} for ${m.shortName} was published on ${fmtDate(m.date)} and sets ${fmtDate(m.effectiveDate)} as the date the change takes effect. The snapshot holds one version, so no earlier date is shown.`);
    else out.push('No event in the snapshot moves a date for this profile, so the data list is empty.');
  } else if (id === 'feed') {
    const data = at(ex.response, ['data']);
    if (Array.isArray(data)) out.push(`This response holds the ${data.length} newest events up to ${fmtDate(demo.today)}.`);
  }
  return out;
}

/** The notes from the demo, without the repeated disclaimer. */
export function demoNotes(ex: ApiExample): string[] {
  return ex.notes.filter((n) => n !== API_DISCLAIMER);
}

export function exampleFor(demo: Demo, id: string): ApiExample | null {
  const e = demo.apiExamples;
  if (!e) return null;
  return id === 'list' ? e.listObligations : id === 'applicability' ? e.applicability : id === 'change' ? e.change : id === 'feed' ? e.changeFeed : null;
}

/* ---------------------------------------------------------------- tabs */

function CodeBlock({ label, text }: { label: string; text: string }) {
  return <pre className="fp-api-code" role="region" aria-label={label} tabIndex={0}><code>{text}</code></pre>;
}

/** Accessible tabs: tablist, tab and tabpanel roles, arrow keys, Home and End, roving tabindex. */
export function ApiExampleTabs({ demo }: { demo: Demo }) {
  const uid = useId();
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const items = CALLS.items;
  const draft = reviewLabel(demo.reviewStatus) !== null;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = nextTab(e.key, i, items.length, getComputedStyle(e.currentTarget).direction === 'rtl');
    if (n === null) return;
    e.preventDefault();
    setActive(n);
    refs.current[n]?.focus();
  };

  return (
    <div className="fp-api-tabs">
      <div role="tablist" aria-label={CALLS.tabListLabel} className="fp-api-tablist">
        {items.map((it, i) => (
          <button
            key={it.id}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            id={`${uid}-tab-${it.id}`}
            aria-selected={active === i}
            aria-controls={`${uid}-panel-${it.id}`}
            tabIndex={active === i ? 0 : -1}
            className="fp-api-tab"
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {it.tab}
          </button>
        ))}
      </div>
      {items.map((it, i) => {
        const ex = exampleFor(demo, it.id);
        const notes = ex ? [...liveNotes(it.id, demo, ex), ...it.tells] : it.tells;
        return (
          <div key={it.id} role="tabpanel" id={`${uid}-panel-${it.id}`} aria-labelledby={`${uid}-tab-${it.id}`} hidden={active !== i} className="fp-api-panel">
            <h3 className="fp-api-h">{it.title}</h3>
            <p className="fp-api-q">{it.question}</p>
            <RichText text={it.general} />
            {ex ? (
              <SampleOutputFrame
                title={`${ex.method} ${it.tab}`}
                icon="window"
                draft={draft}
                noteTitle={CALLS.readTitle}
                note={<ul className="fp-api-tells">{notes.map((n, k) => <li key={k}>{n}</li>)}</ul>}
              >
                <p className="fp-api-disc" role="note">{demo.apiExamples?.disclaimer ?? API_DISCLAIMER}</p>
                <p className="fp-api-label">{CALLS.requestLabel}</p>
                <CodeBlock label={`${it.tab}: ${CALLS.requestLabel}`} text={requestText(ex, CALLS.headers, CALLS.bodyHeader)} />
                <p className="fp-api-label">{CALLS.responseLabel}</p>
                <CodeBlock label={`${it.tab}: ${CALLS.responseLabel}`} text={prettyJson(ex.response)} />
              </SampleOutputFrame>
            ) : (
              <div className="fp-api-ph">
                <GraphMissingNote />
                <p className="fp-api-disc" role="note">{API_DISCLAIMER}</p>
                <p className="fp-api-label">{CALLS.readTitle}</p>
                <ul className="fp-api-tells">{it.tells.map((n, k) => <li key={k}>{n}</li>)}</ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** The example calls, or the placeholder list when the snapshot is missing. Takes the demo as a prop. */
export function ApiCallsSection({ demo }: { demo: Demo }) {
  return (
    <OfferSection id={CALLS.id} title={CALLS.title} lead={CALLS.lead}>
      <div className="fp-api-stack">
        <p className="fp-api-prov">
          {demo.isPlaceholder ? null : <>Graph version {demo.graphVersion}, as of {fmtDate(demo.asOf)}. <ReviewBadge status={demo.reviewStatus} /></>}
        </p>
        <ApiExampleTabs demo={demo} />
        <NotLegalAdvice>{NLA_NOTE}</NotLegalAdvice>
      </div>
    </OfferSection>
  );
}

/* ---------------------------------------------------------------- versions and coverage */

export function ApiUpdatesSection({ demo }: { demo: Demo }) {
  return (
    <OfferSection id={UPDATES.id} title={UPDATES.title} lead={UPDATES.lead}>
      <div className="fp-api-stack">
        <ol className="fp-api-flow" aria-label={UPDATES.flowLabel}>
          {UPDATES.flow.map((s, n) => (
            <li key={s.id}>
              <span className="fp-api-flow-n" aria-hidden="true">{n + 1}</span>
              <p className="fp-api-flow-t">{s.title}</p>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <p>{UPDATES.cadence}</p>
        <SampleOutputFrame
          title={UPDATES_FRAME.title}
          icon="calendar"
          draft={!demo.isPlaceholder && reviewLabel(demo.reviewStatus) !== null}
          note={<p>{UPDATES_FRAME.note}</p>}
        >
          <VersionTimeline versions={demo.versions} events={demo.changes} movedDate={demo.movedDate} isPlaceholder={demo.isPlaceholder} />
        </SampleOutputFrame>
      </div>
    </OfferSection>
  );
}

export function ApiCoverageSection({ demo }: { demo: Demo }) {
  const rows = demo.coverage;
  const total = rows.reduce((n, r) => n + r.obligationCount, 0);
  const split = new Map<string, number>();
  for (const r of rows) for (const x of r.reviewSplit) split.set(x.status, (split.get(x.status) ?? 0) + x.count);
  return (
    <OfferSection id={COVERAGE.id} title={COVERAGE.title} lead={COVERAGE.lead}>
      <div className="fp-api-stack">
        {rows.length === 0 ? (
          <>
            <GraphMissingNote />
            <p>{COVERAGE.placeholder}</p>
          </>
        ) : (
          <div className="fp-api-tablewrap" role="region" aria-label={COVERAGE.caption} tabIndex={0}>
            <table className="co-table fp-api-table">
              <caption>{COVERAGE.caption}. Graph version {demo.graphVersion}, as of {fmtDate(demo.asOf)}.</caption>
              <thead>
                <tr>
                  <th scope="col">{COVERAGE.head.instrument}</th>
                  <th scope="col">{COVERAGE.head.jurisdiction}</th>
                  <th scope="col">{COVERAGE.head.kind}</th>
                  <th scope="col" className="fp-api-num">{COVERAGE.head.count}</th>
                  <th scope="col">{COVERAGE.head.review}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.instrumentId}>
                    <th scope="row">{r.shortName}<span className="fp-api-sub">{r.name}</span></th>
                    <td>{r.jurisdiction}</td>
                    <td>{r.bindingness === 'binding' ? COVERAGE.binding : COVERAGE.voluntary}</td>
                    <td className="fp-api-num">{r.obligationCount}</td>
                    <td>
                      <ul className="fp-api-split">
                        {r.reviewSplit.map((s) => (
                          <li key={s.status}>{s.count} {s.status.replace(/_/g, ' ')} <ReviewBadge status={s.status} /></li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th scope="row">{COVERAGE.totalLabel}</th><td></td><td></td><td className="fp-api-num">{total}</td><td><ul className="fp-api-split">{[...split.entries()].map(([st, n]) => <li key={st}>{n} {st.replace(/_/g, ' ')}</li>)}</ul></td></tr>
              </tfoot>
            </table>
          </div>
        )}
        <p>{COVERAGE.after}</p>
      </div>
    </OfferSection>
  );
}

/* ---------------------------------------------------------------- page */

export default function Api() {
  const demo = useDemo();
  return (
    <OfferPage trail={TRAIL} toc={TOC}>
      <OfferHero {...HERO} />

      <OfferSection id={WHO.id} title={WHO.title} lead={WHO.lead}>
        <SoundsLikeYou items={SOUNDS} />
      </OfferSection>

      <OfferSection id={TERMS.id} title={TERMS.title} lead={TERMS.lead}>
        <dl className="fp-api-terms">
          {TERMS.items.map((t) => (
            <div key={t.id}><dt>{t.term}</dt><dd>{t.def}</dd></div>
          ))}
        </dl>
      </OfferSection>

      <OfferSection id={DATA.id} title={DATA.title} lead={DATA.lead}>
        <div className="fp-api-stack">
          <DataModelDiagram />
          <h3 className="fp-api-h">{DATA.entitiesTitle}</h3>
          <DeliverablesList items={DATA.entities} />
          <h3 className="fp-api-h">{DATA.reviewTitle}</h3>
          <p>{DATA.reviewLead}</p>
          <DeliverablesList items={DATA.review} />
          <h3 className="fp-api-h">{DATA.versionsTitle}</h3>
          <RichText text={DATA.versionsBody} />
        </div>
      </OfferSection>

      <OfferSection id={STORY_SECTION.id} title={STORY_SECTION.title} lead={STORY_SECTION.lead}>
        <StoryCard story={STORY} />
      </OfferSection>

      <ApiCallsSection demo={demo} />
      <ApiUpdatesSection demo={demo} />
      <ApiCoverageSection demo={demo} />

      <OfferSection id={FORMATS.id} title={FORMATS.title} lead={FORMATS.lead}>
        <DeliverablesList items={FORMATS.items} />
      </OfferSection>

      <OfferSection id={ACCESS.id} title={ACCESS.title} lead={ACCESS.lead}>
        <div className="fp-api-stack">
          <ProcessTimeline steps={STEPS} idPrefix="access" label={ACCESS_LABEL} />
          <h3 className="fp-api-h">{ACCESS.priceTitle}</h3>
          <RichText text={ACCESS.priceBody} />
        </div>
      </OfferSection>

      <OfferSection id={FAQ_SECTION.id} title={FAQ_SECTION.title} lead={FAQ_SECTION.lead}>
        <div className="fp-api-stack">
          <FaqAccordion items={FAQ} />
          <NotLegalAdvice>{NLA_NOTE}</NotLegalAdvice>
        </div>
      </OfferSection>

      <CtaBand {...BAND} />
    </OfferPage>
  );
}
