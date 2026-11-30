import { CompanyPage, NotLegalAdvice } from './parts';

export default function Hub() {
  return (
    <CompanyPage title="For companies" lead="Three ways we help companies use AI with confidence." trail={[{ label: 'For companies' }]}>
      <NotLegalAdvice />
    </CompanyPage>
  );
}
