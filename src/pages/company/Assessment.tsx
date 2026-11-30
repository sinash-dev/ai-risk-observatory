import type { ReactNode } from 'react';
import {
  CtaBand, DeliverablesList, FaqAccordion, GraphMissingNote, NotLegalAdvice, OfferHero, OfferPage, OfferSection, PriceCard, PriceGrid,
  ProcessTimeline, RichText, SampleOutputFrame, SoundsLikeYou, StoryCard,
} from '../../components/companies';
import { ApplicabilityGrid, ComplyOnceFlow, DeadlineTimeline } from '../../components/companies/viz';
import { useDemo } from '../../components/companies/viz/useDemo';
import { ReviewBadge } from '../../components/ReviewBadge';
import { MARKET_LABELS, marketLabel } from '../../lib/companiesDemo';
import type { Demo, DemoObligation } from '../../lib/companiesDemo';
import { fmtDate } from '../../data/site';
import {
  COVERAGE_INTRO, CTA_BAND, CTA_FALLBACK, DELIVERABLES, FAQ, HERO, INTAKE, INTAKE_INTRO, KEY_TERMS, PRICE_FACTORS, SAMPLE_ASSUMPTIONS,
  SAMPLE_NOTES, SAMPLE_OPEN_QUESTIONS, SECTION_LEADS, SECTION_TITLES, SITUATIONS, STEPS, STEP_TITLES, STORY, TOC, WHAT_INTRO, priceCard,
} from '../../data/companies/assessment';
import './assessment.css';

// TODO(owner): have a lawyer review the service description and terms before selling (RDG, see docs/STRATEGY.md §6).

/** Kept for other files that import it: the titles of the process steps. */
export const ASSESSMENT_STEPS = STEP_TITLES;

/** A wide table in its own labelled, focusable scroll box. */
function Scroll({ label, children }: { label: string; children: ReactNode }) {
  return <div className="fp-assessment-coverage" role="region" aria-label={label} tabIndex={0}>{children}</div>;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "in effect since D, until E" or "from D". Dates come from the data. */
export function dateText(o: Pick<DemoObligation, 'status' | 'effectiveFrom' | 'effectiveUntil'>): { main: string; until?: string } {
  const main = o.status === 'in_effect' ? `In effect since ${fmtDate(o.effectiveFrom)}` : `From ${fmtDate(o.effectiveFrom)}`;
  return { main, until: o.effectiveUntil ? `until ${fmtDate(o.effectiveUntil)}` : undefined };
}

function SourceLink({ o }: { o: DemoObligation }) {
  return o.sourceUrl
    ? <a href={o.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`Official source for ${o.title} (opens in a new tab)`}>Official source</a>
    : <span className="muted">Not linked</span>;
}

function DutyRows({ rows, withRole }: { rows: DemoObligation[]; withRole: boolean }) {
  return (
    <>
      {rows.map((o) => {
        const d = dateText(o);
        return (
          <tr key={`${o.id}-${o.market}`}>
            <th scope="row">{o.instrumentShortName}<span className="fp-assessment-sub">{marketLabel(o.market)}</span></th>
            <td>{o.title}</td>
            {withRole && <td className="fp-assessment-nowrap">{o.roles.map(cap).join(', ')}</td>}
            <td className="fp-assessment-nowrap">{o.status === 'in_effect' ? 'In effect' : 'Upcoming'}</td>
            <td className="fp-assessment-nowrap">{d.main}{d.until && <span className="fp-assessment-until">{d.until}</span>}</td>
            <td><SourceLink o={o} /></td>
            <td><ReviewBadge status={o.reviewStatus} /></td>
          </tr>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ sample frames, each takes `demo` */

export function SummaryFrame({ demo }: { demo: Demo }) {
  return (
    <SampleOutputFrame title="Executive summary" icon="file" draft={!demo.isPlaceholder} note={<RichText text={SAMPLE_NOTES.summary} />}>
      {demo.isPlaceholder ? <GraphMissingNote /> : (
        <div className="fp-assessment-summary">
          <p className="fp-assessment-lead">
            {demo.company.name}: {plural(demo.inEffectCount, 'duty is', 'duties are')} in effect and {plural(demo.upcomingCount, 'duty is', 'duties are')} upcoming
            for the screening product across {plural(demo.groups.length, 'law', 'laws')}.
          </p>
          <p>{demo.complyOnce.headline}. {demo.complyOnce.honesty}.</p>
          <p>Graph version {demo.graphVersion}, as of {fmtDate(demo.asOf)}.</p>
          <ul>
            <li>What applies now, and where the duty falls on the customer instead.</li>
            <li>The next dates that change anything for you.</li>
            <li>The few things to do first.</li>
          </ul>
        </div>
      )}
    </SampleOutputFrame>
  );
}

export function GridFrame({ demo }: { demo: Demo }) {
  return (
    <SampleOutputFrame title="Applicability per system and market" icon="table" draft={!demo.isPlaceholder} note={<RichText text={SAMPLE_NOTES.grid} />}>
      <ApplicabilityGrid rows={demo.grid} markets={demo.markets} marketNames={MARKET_LABELS} isPlaceholder={demo.isPlaceholder} reviewStatus={demo.reviewStatus} />
    </SampleOutputFrame>
  );
}

export function ObligationsFrame({ demo }: { demo: Demo }) {
  return (
    <>
    <SampleOutputFrame title="Obligations with dates" icon="calendar" draft={!demo.isPlaceholder}>
      {demo.isPlaceholder || demo.tableRows.length === 0 ? <GraphMissingNote /> : (
        <table className="fp-assessment-table">
          <caption>A selection of the provider's duties for the fictional screening product, from the graph</caption>
          <thead>
            <tr><th scope="col">Law</th><th scope="col">Duty in plain words</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col">Date</th><th scope="col">Source</th><th scope="col">Review</th></tr>
          </thead>
          <tbody><DutyRows rows={demo.tableRows} withRole /></tbody>
        </table>
      )}
    </SampleOutputFrame>
    <aside className="fc-howto fp-assessment-below" aria-label="How to read this: Obligations with dates">
      <p className="fc-howto-t">How to read this</p>
      <div className="fc-howto-b"><RichText text={SAMPLE_NOTES.obligations} /></div>
    </aside>
    </>
  );
}

/** Markets where the provider has no duty but the customer has one: the grid shows "needs check" there. */
export function customerMarkets(demo: Demo): string[] {
  const own = demo.grid.find((r) => r.role === 'provider');
  return own ? own.cells.filter((c) => c.status === 'check').map((c) => c.market) : [];
}

export function CustomerDutiesFrame({ demo }: { demo: Demo }) {
  const checks = customerMarkets(demo);
  const picked = demo.customerObligations.filter((o) => checks.includes(o.market));
  const rows = (picked.length > 0 ? picked : demo.customerObligations).slice(0, 8);
  const nyc = checks.includes('US-NYC');
  return (
    <SampleOutputFrame title="Duties that fall on the customer" icon="building" draft={!demo.isPlaceholder} note={<RichText text={nyc ? SAMPLE_NOTES.customerNyc : SAMPLE_NOTES.customer} />}>
      {demo.isPlaceholder || rows.length === 0 ? <GraphMissingNote /> : (
        <table className="fp-assessment-table fp-assessment-small">
          <caption>Duties of the employer that uses the fictional product, shown apart from the provider's duties</caption>
          <thead>
            <tr><th scope="col">Law</th><th scope="col">Duty in plain words</th><th scope="col">Status</th><th scope="col">Date</th><th scope="col">Source</th><th scope="col">Review</th></tr>
          </thead>
          <tbody><DutyRows rows={rows} withRole={false} /></tbody>
        </table>
      )}
    </SampleOutputFrame>
  );
}

export function DeadlinesFrame({ demo }: { demo: Demo }) {
  return (
    <SampleOutputFrame title="Dates that matter" icon="calendar" draft={!demo.isPlaceholder} note={<RichText text={SAMPLE_NOTES.deadlines} />}>
      <DeadlineTimeline deadlines={demo.deadlines} today={demo.today} isPlaceholder={demo.isPlaceholder} reviewStatus={demo.reviewStatus} />
    </SampleOutputFrame>
  );
}

export function ComplyOnceFrame({ demo }: { demo: Demo }) {
  return (
    <SampleOutputFrame title="The comply once control plan" icon="layers" draft={!demo.isPlaceholder} note={<RichText text={SAMPLE_NOTES.flow} />}>
      <ComplyOnceFlow complyOnce={demo.complyOnce} obligations={demo.obligations} isPlaceholder={demo.isPlaceholder} reviewStatus={demo.reviewStatus} />
    </SampleOutputFrame>
  );
}

export function GapsFrame({ demo }: { demo: Demo }) {
  return (
    <SampleOutputFrame title="Gaps to close" icon="check" draft={!demo.isPlaceholder} note={<RichText text={SAMPLE_NOTES.gaps} />}>
      {demo.isPlaceholder || demo.gaps.length === 0 ? <GraphMissingNote /> : (
        <table className="fp-assessment-table">
          <caption>Five sample gaps to close, each with the evidence that would satisfy it</caption>
          <thead>
            <tr><th scope="col">Control</th><th scope="col">Why it matters</th><th scope="col">Evidence that would satisfy it</th><th scope="col">Priority</th></tr>
          </thead>
          <tbody>
            {demo.gaps.map((g) => (
              <tr key={g.controlId}>
                <th scope="row">{g.name}</th>
                <td>{g.why}</td>
                <td>{g.evidence.map((e) => e.name).join(', ')}</td>
                <td><span className={`fp-assessment-prio ${g.priority}`}>{cap(g.priority)}</span><span className="fp-assessment-sub">{g.priorityReason}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </SampleOutputFrame>
  );
}

export function RoadmapFrame({ demo }: { demo: Demo }) {
  const empty = demo.isPlaceholder || demo.roadmap.every((b) => b.count === 0);
  return (
    <SampleOutputFrame title="Prioritised roadmap" icon="route" draft={!demo.isPlaceholder} note={<RichText text={SAMPLE_NOTES.roadmap} />}>
      {empty ? <GraphMissingNote /> : (
        <ul className="fp-assessment-roadmap" aria-label="Roadmap in three buckets">
          {demo.roadmap.map((b) => (
            <li key={b.id}>
              <p className="fp-assessment-bucket">{b.label} <span className="muted">({b.count})</span></p>
              <p className="fp-assessment-rule">{b.rule}</p>
              <ul className="fp-assessment-items">
                {b.items.map((i) => (
                  <li key={i.obligationId}><b>{i.shortName}</b>: {i.title}<span className="fp-assessment-sub">From {fmtDate(i.date)}{i.until ? `, until ${fmtDate(i.until)}` : ''}</span></li>
                ))}
              </ul>
              {b.moreCount > 0 && <p className="fp-assessment-more">and {b.moreCount} more</p>}
            </li>
          ))}
        </ul>
      )}
    </SampleOutputFrame>
  );
}

export function AssumptionsFrame() {
  return (
    <SampleOutputFrame title="Assumptions and open questions" icon="question" note={<RichText text={SAMPLE_NOTES.assumptions} />}>
      <div className="fp-assessment-stack">
        <ul className="fp-assessment-assume">
          {SAMPLE_ASSUMPTIONS.map((a) => (
            <li key={a.id}><b>Assumed:</b> {a.assumption}<span className="fp-assessment-sub">If wrong: {a.ifWrong}</span></li>
          ))}
        </ul>
        <ul className="fp-assessment-assume">
          {SAMPLE_OPEN_QUESTIONS.map((q) => <li key={q}><b>Open question:</b> {q}</li>)}
        </ul>
      </div>
    </SampleOutputFrame>
  );
}

/** All sample frames, in the order of the report. */
export function SampleReport({ demo }: { demo: Demo }) {
  return (
    <>
      <NotLegalAdvice>The sample is general information, not legal advice and not a legal opinion. For a legal opinion, ask a qualified lawyer.</NotLegalAdvice>
      <SummaryFrame demo={demo} />
      <GridFrame demo={demo} />
      <ObligationsFrame demo={demo} />
      <CustomerDutiesFrame demo={demo} />
      <DeadlinesFrame demo={demo} />
      <ComplyOnceFrame demo={demo} />
      <GapsFrame demo={demo} />
      <RoadmapFrame demo={demo} />
      <AssumptionsFrame />
    </>
  );
}

/** The instruments in the graph, from the demo's coverage rows. */
export function CoverageSection({ demo }: { demo: Demo }) {
  return (
    <>
      <RichText text={COVERAGE_INTRO} />
      {demo.coverage.length === 0 ? <GraphMissingNote /> : (
        <>
          <p className="fp-assessment-asof">Graph version {demo.graphVersion}, as of {fmtDate(demo.asOf)}.</p>
          <Scroll label="Laws and standards in the Obligation Graph">
            <table className="fp-assessment-table fp-assessment-small">
              <caption>Instruments in the Obligation Graph, with the number of duties each holds</caption>
              <thead>
                <tr><th scope="col">Instrument</th><th scope="col">Place</th><th scope="col">Kind</th><th scope="col">Duties</th><th scope="col">Review status</th><th scope="col">Source</th></tr>
              </thead>
              <tbody>
                {demo.coverage.map((c) => (
                  <tr key={c.instrumentId}>
                    <th scope="row">{c.shortName}<span className="fp-assessment-sub">{c.name}</span></th>
                    <td className="fp-assessment-nowrap">{marketLabel(c.jurisdiction)}</td>
                    <td>{cap(c.bindingness)}</td>
                    <td>{c.obligationCount}</td>
                    <td><span className="fp-assessment-badges">{c.reviewSplit.map((r) => <ReviewBadge key={r.status} status={r.status} />)}</span></td>
                    <td>{c.officialUrl ? <a href={c.officialUrl} target="_blank" rel="noopener noreferrer" aria-label={`Official source for ${c.shortName} (opens in a new tab)`}>Official source</a> : <span className="muted">Not linked</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Scroll>
        </>
      )}
    </>
  );
}

export default function Assessment() {
  const demo = useDemo();
  return (
    <OfferPage trail={[{ label: 'For companies', to: '/for-companies' }, { label: 'Assessment' }]} toc={TOC}>
      <OfferHero {...HERO} />

      <OfferSection id="fit" title={SECTION_TITLES.fit} lead={SECTION_LEADS.fit}>
        <SoundsLikeYou items={SITUATIONS} />
      </OfferSection>

      <OfferSection id="what" title={SECTION_TITLES.what} lead={SECTION_LEADS.what}>
        <RichText text={WHAT_INTRO} />
        <h3 className="fc-block-h">Key terms, explained once</h3>
        <DeliverablesList items={KEY_TERMS} />
      </OfferSection>

      <OfferSection id="example" title={SECTION_TITLES.example} lead={SECTION_LEADS.example}>
        <StoryCard story={STORY} />
      </OfferSection>

      <OfferSection id="process" title={SECTION_TITLES.process} lead={SECTION_LEADS.process}>
        <ProcessTimeline steps={STEPS} idPrefix="proc" />
      </OfferSection>

      <OfferSection id="intake" title={SECTION_TITLES.intake} lead={SECTION_LEADS.intake}>
        <RichText text={INTAKE_INTRO} />
        <Scroll label="Intake questions">
          <table className="fp-assessment-table">
            <caption>The eight questions asked for each AI system, with the reason for each</caption>
            <thead><tr><th scope="col">Topic</th><th scope="col">What we ask</th><th scope="col">Why we ask</th></tr></thead>
            <tbody>
              {INTAKE.map((q) => (
                <tr key={q.id}><th scope="row">{q.topic}</th><td>{q.asks}</td><td>{q.why}</td></tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </OfferSection>

      <OfferSection id="deliverables" title={SECTION_TITLES.deliverables} lead={SECTION_LEADS.deliverables}>
        <DeliverablesList items={DELIVERABLES} />
      </OfferSection>

      <OfferSection id="sample" title={SECTION_TITLES.sample} lead={SECTION_LEADS.sample}>
        <SampleReport demo={demo} />
      </OfferSection>

      <OfferSection id="price" title={SECTION_TITLES.price} lead={SECTION_LEADS.price}>
        <PriceGrid><PriceCard card={priceCard()} /></PriceGrid>
        <RichText text={PRICE_FACTORS} />
      </OfferSection>

      <OfferSection id="coverage" title={SECTION_TITLES.coverage} lead={SECTION_LEADS.coverage}>
        <CoverageSection demo={demo} />
      </OfferSection>

      <OfferSection id="faq" title={SECTION_TITLES.faq} lead={SECTION_LEADS.faq}>
        <FaqAccordion items={FAQ} />
        <NotLegalAdvice>The assessment is general information, not legal advice. It is not a legal opinion on your case. For a legal opinion, ask a qualified lawyer in the market that matters.</NotLegalAdvice>
      </OfferSection>

      <CtaBand {...CTA_BAND} fallback={CTA_FALLBACK} />
    </OfferPage>
  );
}
