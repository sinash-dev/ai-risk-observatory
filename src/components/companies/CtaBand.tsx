import { NewsletterLink } from '../Cta';
import { NEWSLETTER_URL } from '../../data/site';
import { ContactCta, LinkButton, canContactFor } from './parts';
import { RichText } from './RichText';
import type { LinkSpec, Rich } from './types';

/**
 * The closing call to action. With a contact route (form or email) it shows the contact button and,
 * when set, the newsletter link. Without one it shows the `fallback` internal links as plain buttons
 * instead, so the band never looks broken. `canContact` and `showNewsletter` can be passed in for tests.
 */
export function CtaBand({ id = 'cta', title, body, subject, label, event, fallback = [], as: Heading = 'h2', canContact, showNewsletter = !!NEWSLETTER_URL }: {
  id?: string; title: string; body?: Rich; subject: string; label: string; event: string;
  fallback?: LinkSpec[]; as?: 'h2' | 'h3'; canContact?: boolean; showNewsletter?: boolean;
}) {
  const contact = canContactFor(subject, canContact);
  return (
    <section id={id} className="card card-pad raised fc-band" aria-labelledby={`${id}-h`} data-contact={contact ? 'yes' : 'no'}>
      <Heading id={`${id}-h`}>{title}</Heading>
      {body && <RichText text={body} />}
      {(contact || fallback.length > 0 || (showNewsletter && !!NEWSLETTER_URL)) && <div className="co-actions">
        {contact ? (
          <>
            <ContactCta cta={{ subject, label, event }} canContact={canContact} />
            {showNewsletter && <NewsletterLink event={`${event}-newsletter`} />}
          </>
        ) : (
          <>
            {fallback.map((f) => <LinkButton key={f.to + f.label} spec={f} />)}
            {showNewsletter && <NewsletterLink event={`${event}-newsletter`} />}
          </>
        )}
      </div>}
    </section>
  );
}
