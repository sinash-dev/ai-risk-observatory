import { EntryList, Entry } from '../ui/Entry';
import { fmtDate } from '../../data/site';
import { DELIVERABLES } from '../../data/companies/assessment';
import { HOW_ITEMS } from '../../data/companies/hub';
import { instrumentsLite, liteMeta } from '../../lib/graphLite';
import { GraphMissingNote, DraftBadge } from './Notes';
import { OfferSection } from './OfferPage';
import { RichText } from './RichText';
import './howWeKnow.css';

export const HOW_WE_KNOW_ID = 'how-we-know';
export const HOW_WE_KNOW_TITLE = 'How we know';

/** What the graph snapshot says about itself. An empty `version` means the snapshot is missing. */
export interface GraphFacts { version: string; asOf: string; instruments: number }

/** Read from the committed snapshot: the version, the as-of date and the number of instruments. */
export function graphFacts(): GraphFacts {
  try {
    const m = liteMeta();
    return { version: m.graphVersion ?? '', asOf: m.asOf ?? '', instruments: instrumentsLite().length };
  } catch {
    return { version: '', asOf: '', instruments: 0 };
  }
}

/** "Graph version V, as of D." (the sentence form the assessment already uses), or null when the snapshot is missing. */
export function versionLine(f: GraphFacts): string | null {
  if (!f.version) return null;
  return f.asOf ? `Graph version ${f.version}, as of ${fmtDate(f.asOf)}.` : `Graph version ${f.version}.`;
}

/** The plain statement that most items are drafts: the sentence of the assessment's "Sources and review status", word for word. */
export const MOSTLY_DRAFT = DELIVERABLES.find((d) => d.id === 'sources')?.body.match(/Because the graph is still drafted[^]*$/)?.[0] ?? '';

const bodyOf = (id: string): string => HOW_ITEMS.find((i) => i.id === id)?.body ?? '';

/** Source, Review, Version. The first two are the texts of "How we work" on the hub, word for word. */
export function HowWeKnowEntries({ facts }: { facts?: GraphFacts }) {
  const f = facts ?? graphFacts();
  const line = versionLine(f);
  return (
    <EntryList label="How we know" className="hwk-list">
      <Entry title="Source"><RichText text={bodyOf('sources')} /></Entry>
      <Entry title="Review" status={<DraftBadge />}>
        {MOSTLY_DRAFT && <p className="hwk-draft">{MOSTLY_DRAFT}</p>}
        <RichText text={bodyOf('review')} />
      </Entry>
      <Entry title="Version">
        {line == null ? <GraphMissingNote /> : (
          <p className="hwk-version">
            {line}
            {f.instruments > 0 && <> <span className="hwk-count">{f.instruments} laws and standards.</span></>}
          </p>
        )}
      </Entry>
    </EntryList>
  );
}

/** The "How we know" block (O-10). On offer pages it is a numbered section; `plain` gives a bare section for pages without that layout. */
export function HowWeKnow({ plain = false, facts }: { plain?: boolean; facts?: GraphFacts }) {
  if (!plain) {
    return (
      <OfferSection id={HOW_WE_KNOW_ID} title={HOW_WE_KNOW_TITLE}>
        <HowWeKnowEntries facts={facts} />
      </OfferSection>
    );
  }
  return (
    <section id={HOW_WE_KNOW_ID} className="hwk" aria-labelledby={`${HOW_WE_KNOW_ID}-h`}>
      <h2 id={`${HOW_WE_KNOW_ID}-h`}>{HOW_WE_KNOW_TITLE}</h2>
      <HowWeKnowEntries facts={facts} />
    </section>
  );
}
