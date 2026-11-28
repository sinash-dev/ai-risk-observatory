import { Link } from '../../components/Link';
import { CompanyPage, Enquire, NotLegalAdvice } from './parts';

export const ASSESSMENT_STEPS = [
  'You describe one AI system: what it does, who it affects and the markets where you offer or use it.',
  'We match it against the rules in those markets, using official sources, and list the ones that may apply.',
  'For each rule, we name the controls that would meet it and mark which ones you already have.',
  'You receive the written assessment. You decide what to do next.',
];

export default function Assessment() {
  return (
    <CompanyPage
      title="Cross-market applicability assessment"
      lead="A structured assessment of which AI rules may apply to your system in each market, and which controls would meet them."
      trail={[{ label: 'For companies' }, { label: 'Assessment' }]}
    >
      <section className="stack" aria-labelledby="as-get">
        <h2 id="as-get">What you get</h2>
        <ul>
          <li>A written summary of the rules that may apply to the system, market by market.</li>
          <li>The controls that would meet each rule, drawn from the <Link to="/crosswalk">controls crosswalk</Link>.</li>
          <li>A list of gaps against the controls you already have, in a suggested order.</li>
        </ul>
        <p>The assessment rests on the information you give us. If the system or the rules change, the result may no longer hold.</p>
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
        <p>The assessment is not legal advice and does not replace a lawyer. It does not certify the system or confirm that you comply. If you need a legal opinion on a point, ask a qualified lawyer in the market that matters.</p>
        <p>The founding price is on the <Link to="/pricing">pricing page</Link>.</p>
      </section>

      <Enquire subject="Cross-market assessment" label="Ask about an assessment" event="assessment-page" note="Tell us about the system and the markets. We will reply with what we need to scope it." />
      <NotLegalAdvice />
    </CompanyPage>
  );
}
