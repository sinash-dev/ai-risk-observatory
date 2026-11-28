import { Link } from '../../components/Link';
import { CompanyPage, Enquire, NotLegalAdvice } from './parts';

export default function TrustKit() {
  return (
    <CompanyPage
      title="AI Trust Kit: early access"
      lead="Planned help for AI vendors to answer enterprise due-diligence questions and to keep a trust page current."
      trail={[{ label: 'For companies' }, { label: 'AI Trust Kit' }]}
    >
      <p className="card quiet card-pad"><b>Status:</b> the kit is planned and does not exist yet. Early access means you tell us what you need, and we build with you.</p>

      <section className="stack" aria-labelledby="tk-why">
        <h2 id="tk-why">The problem</h2>
        <p>Large customers send security and AI questionnaires before they buy. The questions repeat, the answers sit in many places, and each reply takes days. A trust page that goes stale does more harm than none.</p>
      </section>

      <section className="stack" aria-labelledby="tk-plan">
        <h2 id="tk-plan">What is planned</h2>
        <ul>
          <li>Answers to common AI due-diligence questions, written from your own records.</li>
          <li>A trust page that shows what you do today and the date it was last checked.</li>
          <li>A review prompt when a rule you rely on changes.</li>
        </ul>
      </section>

      <section className="stack" aria-labelledby="tk-import">
        <h2 id="tk-import">Start from your register</h2>
        <p>A register exported from <Link to="/register">My AI register</Link> can be saved as <code>trust-kit-import.json</code>. Once the kit exists, you will be able to import that file, so the systems you already listed do not need typing again.</p>
      </section>

      <Enquire subject="AI Trust Kit early access" label="Join early access" event="trust-kit-page" note="Say which questionnaires you answer most often. We will use that to decide what to build first." />
      <p className="small">Founding prices are on the <Link to="/pricing">pricing page</Link>.</p>
      <NotLegalAdvice />
    </CompanyPage>
  );
}
