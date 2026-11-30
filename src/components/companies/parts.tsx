import { ContactButton } from '../Cta';
import { Link } from '../Link';
import { contactHref } from '../../data/site';
import { track } from '../../lib/track';
import type { CtaSpec, LinkSpec } from './types';

/** Internal path or in-page anchor as a plain `.btn` (never primary). */
export function LinkButton({ spec }: { spec: LinkSpec }) {
  const onClick = spec.event ? () => track(`cta-${spec.event}`) : undefined;
  if (spec.to.startsWith('#')) return <a href={spec.to} className="btn" onClick={onClick}>{spec.label}</a>;
  return <Link to={spec.to} className="btn" onClick={onClick}>{spec.label}</Link>;
}

/** True when a contact CTA would render something. `override` lets tests force either state. */
export function canContactFor(subject: string, override?: boolean): boolean {
  return override ?? contactHref(subject) !== null;
}

/** Primary contact button, or nothing when there is no contact route. */
export function ContactCta({ cta, canContact }: { cta: CtaSpec; canContact?: boolean }) {
  if (!canContactFor(cta.subject, canContact)) return null;
  return <ContactButton subject={cta.subject} label={cta.label} event={cta.event} />;
}
