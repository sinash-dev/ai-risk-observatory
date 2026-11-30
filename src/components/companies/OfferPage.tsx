import type { ReactNode } from 'react';
import { Breadcrumbs, Toc } from '../Nav';
import { RichText } from './RichText';
import type { Rich, TocItem } from './types';

/** "On this page" table of contents: sticky chip bar on small screens, right rail from 1200 px. Must be a direct child of the `with-rail` grid. */
export function OnThisPage({ items, label = 'On this page' }: { items: TocItem[]; label?: string }) {
  return <Toc items={items} label={label} />;
}

/**
 * Shell for an offer page: breadcrumbs, the right-rail table of contents and a wide column that can hold
 * tables and diagrams. Put the `OfferHero` first in `children`, then one `OfferSection` per `toc` entry.
 */
export function OfferPage({ trail, toc, children }: { trail: { to?: string; label: string }[]; toc: TocItem[]; children: ReactNode }) {
  return (
    <div className="with-rail fc-page">
      <OnThisPage items={toc} />
      <div className="rail-main">
        <div className="wrap fc-wrap">
          <Breadcrumbs trail={trail} />
          {children}
        </div>
      </div>
    </div>
  );
}

/** A titled section: `section` > `h2`, with scroll margin for the sticky header. Components inside use h3. */
export function OfferSection({ id, title, lead, children }: { id: string; title: string; lead?: Rich; children?: ReactNode }) {
  return (
    <section id={id} className="fc-section" aria-labelledby={`${id}-h`}>
      <header className="fc-section-head">
        <h2 id={`${id}-h`}>{title}</h2>
        {lead && <RichText text={lead} className="fc-lead" />}
      </header>
      {children}
    </section>
  );
}
