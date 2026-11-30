import { AvailabilityBadge } from './Notes';
import { ContactCta, LinkButton, canContactFor } from './parts';
import { RichText } from './RichText';
import type { ContactConfig, HeroContent } from './types';

/**
 * Page hero: the only h1. The primary contact CTA disappears when there is no contact route
 * (no form and no email); the secondary in-page or internal link always shows.
 */
export function OfferHero({ title, promise, subline, availability, primary, secondary, contact }: HeroContent & { contact?: ContactConfig }) {
  const showPrimary = !!primary && canContactFor(primary.subject, contact);
  return (
    <header className="fc-hero">
      {availability && <AvailabilityBadge availability={availability} />}
      <h1>{title}</h1>
      <RichText text={promise} className="fc-hero-promise" />
      {subline && <RichText text={subline} className="fc-hero-sub" />}
      {(showPrimary || secondary) && (
        <div className="co-actions fc-hero-actions">
          {showPrimary && primary && <ContactCta cta={primary} contact={contact} />}
          {secondary && <LinkButton spec={secondary} />}
        </div>
      )}
    </header>
  );
}
