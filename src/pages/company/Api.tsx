import { Link } from '../../components/Link';
import { CompanyPage, Enquire, NotLegalAdvice } from './parts';

export default function Api() {
  return (
    <CompanyPage
      title="Obligation Graph API: early access"
      lead="The Obligation Graph is a versioned, machine-readable map of AI obligations across jurisdictions, with change events."
      trail={[{ label: 'For companies' }, { label: 'Obligation Graph API' }]}
    >
      <section className="stack" aria-labelledby="api-what">
        <h2 id="api-what">What it is</h2>
        <ul>
          <li><b>Obligations.</b> Each duty from a law, standard or guide is one item, with its source and the kind of system or role it applies to.</li>
          <li><b>Versions.</b> Every release has a version number, so a result can be traced to the data that produced it.</li>
          <li><b>Change events.</b> When a rule changes, the graph records what changed and when, so your own tools can react.</li>
          <li><b>Review status.</b> Each item carries one. Items marked &quot;Draft – not yet reviewed&quot; were drafted with AI help and have not yet been checked by a person.</li>
        </ul>
      </section>

      <section className="stack" aria-labelledby="api-use">
        <h2 id="api-use">What you could build with it</h2>
        <p>Compliance tools, procurement checks and internal registers can read one shared source instead of keeping their own copy of the rules.</p>
        <p>This site shows the human-readable side: see the <Link to="/rules">frameworks</Link> and the <Link to="/crosswalk">controls crosswalk</Link>. The API is in early access, so the shape of the data may change before it settles.</p>
      </section>

      <Enquire subject="Obligation Graph API early access" label="Join early access" event="api-page" note="Tell us what you would build and which jurisdictions you need first." />
      <p className="small">API pricing is on request. See the <Link to="/pricing">pricing page</Link>.</p>
      <NotLegalAdvice />
    </CompanyPage>
  );
}
