import { Link } from '../../components/Link';
import { CompanyPage, Enquire, NotLegalAdvice } from './parts';

// TODO(owner): have a lawyer review the service description and terms before selling (RDG, see docs/STRATEGY.md §6).
export const ASSESSMENT_STEPS = [
  'You describe one AI system and the markets where you offer or use it, by answering our questionnaire.',
  'We map your answers against the published Obligation Graph data.',
  'The data links your answers to rules and to controls. We show you those links.',
  'You receive an indicative map and a list of controls to consider. You decide what to do with it.',
];

export default function Assessment() {
  return (
    <CompanyPage
      title="Cross-market applicability assessment"
      lead="A structured self-assessment. You answer a questionnaire, and the published Obligation Graph data shows which AI rules and controls it links to your answers."
      trail={[{ label: 'For companies' }, { label: 'Assessment' }]}
    >
      <section className="stack" aria-labelledby="as-get">
        <h2 id="as-get">What you get</h2>
        <ul>
          <li>An indicative map of the rules that the data links to your answers, market by market.</li>
          <li>The controls the data links to each rule, drawn from the <Link to="/crosswalk">controls crosswalk</Link>.</li>
          <li>A list of controls to consider, so you can compare it with what you already do.</li>
        </ul>
        <p>The map rests on your own answers and on the data at the time. If the system or the rules change, it may no longer hold.</p>
      </section>

      <section className="stack" aria-labelledby="as-who">
        <h2 id="as-who">Who it is for</h2>
        <ul>
          <li>Companies that offer or use AI in more than one market.</li>
          <li>Compliance and product leads who need a clear starting point before they brief a lawyer.</li>
          <li>AI vendors whose customers ask which rules apply to the product.</li>
        </ul>
      </section>

      <section className="stack" aria-labelledby="as-how">
        <h2 id="as-how">How it works</h2>
        <ol className="co-steps">
          {ASSESSMENT_STEPS.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </section>

      <section className="stack" aria-labelledby="as-limits">
        <h2 id="as-limits">What it is not</h2>
        <p>The output is not legal advice. It is not a legal opinion on your case, and it does not certify the system or confirm that you comply. For a legal opinion, ask a qualified lawyer in the market that matters.</p>
        <p>The founding price is on the <Link to="/pricing">pricing page</Link>.</p>
      </section>

      <Enquire subject="Cross-market assessment" label="Ask about an assessment" event="assessment-page" note="Tell us which system and markets you have in mind, and we will reply with the questionnaire." />
      <NotLegalAdvice />
    </CompanyPage>
  );
}
