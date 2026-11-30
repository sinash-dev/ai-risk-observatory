/*
 * TODO(owner): have a lawyer review the wording of this page and of the outputs it describes before the
 * kit takes real customers (RDG, see docs/STRATEGY.md §6). Everything here is structured information to
 * prepare decisions; the legal opinion stays with the company's own lawyer.
 */
import '../../components/companies/companies.css';
import {
  CtaBand, DeliverablesList, FaqAccordion, GraphMissingNote, Icon, NotLegalAdvice, OfferHero, OfferPage, OfferSection, PriceCard, PriceGrid,
  ProcessTimeline, RichText, SampleOutputFrame, SoundsLikeYou, StoryCard,
} from '../../components/companies';
import { BeforeAfterBars, ReadinessGauge } from '../../components/companies/viz';
import { kindLabel } from '../../components/companies/viz/labels';
import { useDemo } from '../../components/companies/viz/useDemo';
import { ReviewBadge } from '../../components/ReviewBadge';
import type { Demo } from '../../lib/companiesDemo';
import { reviewLabel } from '../../lib/graphCore';
import { fmtDate } from '../../data/site';
import {
  AIBOM, BAND, BARS, CHANGE_ALERT, CONTROL, FAQ, FAQ_LEAD, HERO, NLA_TEXT, PLANS, PROBLEM, PROCESS_LEAD, QUESTIONNAIRE, READINESS, SAMPLES_LEAD,
  SITUATIONS, SITUATIONS_HEADING, SITUATIONS_LEAD, STEPS, STORY, TOC, TRAIL, TRUSTPAGE,
} from '../../data/companies/trustKit';
import './trustKit.css';

const isDraft = (demo: Demo) => !demo.isPlaceholder && reviewLabel(demo.reviewStatus) !== null;

/** Sample (b): the readiness figure. Takes the demo as a prop so the placeholder can be tested. */
export function ReadinessSample({ demo }: { demo: Demo }) {
  return (
    <SampleOutputFrame title={READINESS.title} icon="chart" draft={isDraft(demo)} note={<RichText text={READINESS.note} />}>
      <ReadinessGauge readiness={demo.readiness} isPlaceholder={demo.isPlaceholder} reviewStatus={demo.reviewStatus} />
    </SampleOutputFrame>
  );
}

/** Sample (e): the "What changed for your product" alert, built from the graph's change events. */
export function ChangeAlertSample({ demo }: { demo: Demo }) {
  const moved = demo.movedDate;
  const event = moved ? demo.changes.find((c) => c.id === moved.changeId) : undefined;
  const lead = moved ?? demo.changes[0];
  const leadId = moved?.changeId ?? demo.changes[0]?.id;
  const others = demo.changes.filter((c) => c.id !== leadId).slice(0, 3);
  const system = demo.systems[0];
  return (
    <SampleOutputFrame title={CHANGE_ALERT.title} icon="alert" draft={isDraft(demo)} note={<RichText text={CHANGE_ALERT.note} />}>
      {demo.isPlaceholder || !lead ? (
        <GraphMissingNote />
      ) : (
        <div className="fp-trustkit-alert">
          <p className="fp-trustkit-alert-h">
            <span className="fp-trustkit-alert-kind">{kindLabel(lead.kind)}</span>
            <span>{lead.shortName}</span>
            <ReviewBadge status={event?.reviewStatus ?? demo.reviewStatus} />
          </p>
          <p className="fp-trustkit-alert-title">{lead.title}</p>
          <p>{CHANGE_ALERT.intro}</p>
          <p>Shown for {system.name}, a fictional product: its profile is the demo profile used across this website, not Lumen Chat's.</p>
          <dl className="fp-trustkit-dates">
            <div><dt>Recorded in the graph</dt><dd>{fmtDate(lead.date)}</dd></div>
            {lead.effectiveDate && <div><dt>Effective date</dt><dd>{fmtDate(lead.effectiveDate)}</dd></div>}
            {event && <div><dt>Duties touched</dt><dd>{event.relevantCount} of {event.affectsCount} apply to this profile</dd></div>}
          </dl>
          <p>{lead.summary}</p>
          {lead.sourceUrl && <p><a href={lead.sourceUrl} target="_blank" rel="noopener noreferrer">Official source</a></p>}
          <p className="fp-trustkit-label">Documents flagged as possibly outdated</p>
          <ul className="fp-trustkit-flag">{CHANGE_ALERT.flagged.map((d) => <li key={d}>{d}</li>)}</ul>
          {others.length > 0 && (
            <>
              <p className="fp-trustkit-label">Other changes that touch this profile</p>
              <ul className="fp-trustkit-more">
                {others.map((c) => <li key={c.id}>{kindLabel(c.kind)}: {c.title} ({c.shortName}, {fmtDate(c.date)})</li>)}
              </ul>
            </>
          )}
        </div>
      )}
    </SampleOutputFrame>
  );
}

function QuestionnaireSample() {
  const q = QUESTIONNAIRE;
  return (
    <SampleOutputFrame title={q.title} icon="table" note={<RichText text={q.note} />}>
      <table className="fp-trustkit-table">
        <caption>Two rows from a fictional bank questionnaire, as the kit drafts them</caption>
        <thead>
          <tr><th scope="col">{q.columns.number}</th><th scope="col">{q.columns.question}</th><th scope="col">{q.columns.answer}</th><th scope="col">{q.columns.basis}</th></tr>
        </thead>
        <tbody>
          {q.rows.map((r) => (
            <tr key={r.id}>
              <td className="fp-trustkit-num">{r.number}</td>
              <td>{r.question}</td>
              <td>
                {r.status === 'approved' ? (
                  <>
                    <span className="fp-trustkit-state fp-trustkit-state-ok"><Icon name="check" size={14} />Approved</span>
                    <p>{r.answer}</p>
                  </>
                ) : (
                  <>
                    <span className="fp-trustkit-state fp-trustkit-state-need"><Icon name="question" size={14} />Needs input</span>
                    <p className="fp-trustkit-label">What is missing</p>
                    <ul className="fp-trustkit-miss">{r.missing?.map((m) => <li key={m}>{m}</li>)}</ul>
                    <p className="fp-trustkit-label">Evidence that would satisfy it</p>
                    <ul className="fp-trustkit-miss">{r.evidenceWouldSatisfy?.map((m) => <li key={m}>{m}</li>)}</ul>
                  </>
                )}
              </td>
              <td>
                {r.citations.length > 0 ? (
                  <>
                    <ul className="fp-trustkit-chips" aria-label="Citations">{r.citations.map((c) => <li key={c} className="fp-trustkit-chip">{c}</li>)}</ul>
                    <p className="fp-trustkit-conf">Confidence: {r.confidence}</p>
                  </>
                ) : (
                  <p className="fp-trustkit-conf">No citations. No confidence given, because nothing was drafted.</p>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </SampleOutputFrame>
  );
}

function AibomSample() {
  return (
    <SampleOutputFrame title={AIBOM.title} icon="layers" note={<RichText text={AIBOM.note} />}>
      <table className="fp-trustkit-table">
        <caption>AI components found by the code scan of a fictional product</caption>
        <thead><tr>{AIBOM.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {AIBOM.rows.map((r) => (
            <tr key={r.id}>
              <th scope="row"><code className="fc-code">{r.component}</code></th>
              <td>{r.kind}</td><td>{r.supplier}</td><td>{r.version}</td><td>{r.foundIn}</td><td>{r.how}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fp-trustkit-conf">{AIBOM.snippetTitle}</p>
      <pre className="fp-trustkit-code" role="region" aria-label="CycloneDX sample" tabIndex={0}><code>{AIBOM.snippet}</code></pre>
    </SampleOutputFrame>
  );
}

function TrustPageSample() {
  const t = TRUSTPAGE;
  const docs = (access: 'public' | 'gated') => t.docs.filter((d) => d.access === access);
  return (
    <SampleOutputFrame title={t.title} icon="window" note={<RichText text={t.note} />}>
      <div className="fp-trustkit-mock">
        <p className="fp-trustkit-banner"><Icon name="info" size={18} />{t.banner}</p>
        <div className="fp-trustkit-mock-body">
          <p className="fp-trustkit-mock-title">Lumen Chat: AI trust page</p>
          <p className="fp-trustkit-mock-intro">{t.intro}</p>
          <p className="fp-trustkit-mock-h">{t.publicHeading}</p>
          <ul className="fp-trustkit-docs">
            {docs('public').map((d) => <li key={d.id} className="fp-trustkit-doc"><Icon name="file" size={16} />{d.name}<span className="fp-trustkit-doc-kind">{d.kind}</span><span className="fp-trustkit-doc-tag">Public</span></li>)}
          </ul>
          <p className="fp-trustkit-mock-h">{t.gatedHeading}</p>
          <p className="fp-trustkit-mock-intro">{t.gatedHelp}</p>
          <ul className="fp-trustkit-docs">
            {docs('gated').map((d) => <li key={d.id} className="fp-trustkit-doc"><Icon name="lock" size={16} />{d.name}<span className="fp-trustkit-doc-kind">{d.kind}</span><span className="fp-trustkit-doc-tag">Gated</span></li>)}
          </ul>
          <span className="fp-trustkit-fakebtn">{t.requestLabel}</span>
        </div>
      </div>
      <p className="fp-trustkit-conf">The request form behind the real button asks for:</p>
      <ul className="fp-trustkit-fields">{t.formFields.map((f) => <li key={f}>{f}</li>)}</ul>
    </SampleOutputFrame>
  );
}

export default function TrustKit() {
  const demo = useDemo();
  return (
    <OfferPage trail={TRAIL} toc={TOC}>
      <OfferHero {...HERO} />

      <OfferSection id="situations" title={SITUATIONS_HEADING} lead={SITUATIONS_LEAD}>
        <SoundsLikeYou items={SITUATIONS} />
      </OfferSection>

      <OfferSection id="problem" title="The problem: AI due-diligence questionnaires" lead={PROBLEM.lead}>
        <DeliverablesList items={PROBLEM.blocks} />
        <RichText text={PROBLEM.closing} />
      </OfferSection>

      <OfferSection id="story" title="An example: Lumen Chat and a bank's 120 questions" lead="A made-up company, to show the shape of the work.">
        <StoryCard story={STORY} />
        <BeforeAfterBars rows={BARS.rows} unit="hours" company="Lumen Chat" caption={BARS.caption} />
      </OfferSection>

      <OfferSection id="process" title="How it works, step by step" lead={PROCESS_LEAD}>
        <ProcessTimeline steps={STEPS} idPrefix="step" label="Nine steps of the AI Trust Kit" />
      </OfferSection>

      <OfferSection id="samples" title="Sample outputs" lead={SAMPLES_LEAD}>
        <h3 className="fp-trustkit-sub">A. Questionnaire answers: one approved, one needing input</h3>
        <QuestionnaireSample />
        <h3 className="fp-trustkit-sub">B. Readiness score and coverage</h3>
        <ReadinessSample demo={demo} />
        <h3 className="fp-trustkit-sub">C. AI-BOM excerpt from the code scan</h3>
        <AibomSample />
        <h3 className="fp-trustkit-sub">D. The trust page</h3>
        <TrustPageSample />
        <h3 className="fp-trustkit-sub">E. What changed for your product</h3>
        <ChangeAlertSample demo={demo} />
        <NotLegalAdvice>{NLA_TEXT}</NotLegalAdvice>
      </OfferSection>

      <OfferSection id="control" title="You stay in control" lead={CONTROL.lead}>
        <DeliverablesList items={CONTROL.items} />
      </OfferSection>

      <OfferSection id="plans" title="Plans and early access" lead={PLANS.lead}>
        <PriceGrid>
          <PriceCard card={PLANS.readiness} />
          <PriceCard card={PLANS.current} />
        </PriceGrid>
        <RichText text={PLANS.priceNote} />
        <div className="fp-trustkit-partners">
          <h3>{PLANS.partners.title}</h3>
          <RichText text={PLANS.partners.body} />
        </div>
      </OfferSection>

      <OfferSection id="faq" title="Frequently asked questions" lead={FAQ_LEAD}>
        <FaqAccordion items={FAQ} />
        <NotLegalAdvice>{NLA_TEXT}</NotLegalAdvice>
      </OfferSection>

      <CtaBand {...BAND} />
    </OfferPage>
  );
}
