import { Link } from '../../components/Link';
import { fmtEur, PRICING } from '../../data/site';
import { CompanyPage, Enquire, NotLegalAdvice } from './parts';

/*
 * TODO(owner): these prices say nothing about VAT or other tax. Decide how to state it
 * (net or gross, which countries) before the site takes real enquiries.
 */

export interface PriceRow { id: string; name: string; to: string; price: string; unit: string; note: string }

/** Rows for the table. Prices are read only from PRICING; null means "On request". */
export function priceRows(p: { assessmentFrom: number; trustKitReadinessFrom: number; trustKitKeepCurrentMonthly: number; api: number | null } = PRICING): PriceRow[] {
  const money = (n: number | null) => (n === null ? 'On request' : fmtEur(n));
  return [
    { id: 'assessment', name: 'Cross-market assessment', to: '/services/assessment', price: money(p.assessmentFrom), unit: 'from, per system', note: 'A structured assessment of the rules that may apply and the controls that meet them.' },
    { id: 'readiness', name: 'AI Trust Kit: Readiness Pack', to: '/trust-kit', price: money(p.trustKitReadinessFrom), unit: 'from, one-off', note: 'Early access. The kit is planned.' },
    { id: 'current', name: 'AI Trust Kit: Keep Current', to: '/trust-kit', price: money(p.trustKitKeepCurrentMonthly), unit: 'per month', note: 'Planned: would keep your trust page current as rules change. Early access.' },
    { id: 'api', name: 'Obligation Graph API', to: '/api', price: money(p.api), unit: '', note: 'Early access. Priced to your use.' },
  ];
}

export default function Pricing() {
  const rows = priceRows();
  return (
    <CompanyPage
      title="Pricing"
      lead="Founding prices for the first customers. They may change for later ones."
      trail={[{ label: 'For companies' }, { label: 'Pricing' }]}
    >
      <div className="co-table-wrap" role="region" aria-label="Founding prices table" tabIndex={0}>
        <table className="co-table">
          <caption>Founding prices in euro</caption>
          <thead>
            <tr><th scope="col">Service</th><th scope="col">Price</th><th scope="col">What it covers</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row"><Link to={r.to}>{r.name}</Link></th>
                <td><span className="co-price">{r.price}</span>{r.unit && <><br /><span className="small muted">{r.unit}</span></>}</td>
                <td>{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>“From” means the starting price. The final price depends on the scope we agree with you.</p>

      <Enquire subject="Pricing enquiry" label="Ask about pricing" event="pricing-page" />
      <NotLegalAdvice />
    </CompanyPage>
  );
}
