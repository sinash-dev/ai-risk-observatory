import { AvailabilityBadge } from './Notes';
import { Link } from '../Link';
import type { Availability } from './types';
import './offerTiles.css';

export interface OfferTile {
  id: string;
  name: string;
  /** Internal route of the offer page. */
  to: string;
  availability: Availability;
  /** The price as the page already states it: "From €3,000", "On request". Never computed here. */
  price: string;
  unit?: string;
  /** The line under the price, as the page already states it. */
  note?: string;
}

/**
 * The three offers at a glance: name, status and the price line, each tile one link to the offer. Every value is passed
 * in from the data the page already uses, so the tiles add no text of their own. The tiles are equal in size whatever the
 * price: a price is a label here, never a length.
 */
export function OfferTiles({ tiles, label, onNavigate }: { tiles: OfferTile[]; label: string; onNavigate?: (id: string) => void }) {
  return (
    <ul className="fc-otiles" aria-label={label}>
      {tiles.map((t) => (
        <li key={t.id} className="fc-otile">
          <p className="fc-otile-status"><AvailabilityBadge availability={t.availability} /></p>
          <p className="fc-otile-name"><Link to={t.to} onClick={onNavigate ? () => onNavigate(t.id) : undefined}>{t.name}</Link></p>
          <p className="fc-otile-price">
            <span className="co-price">{t.price}</span>
            {t.unit && <span className="fc-otile-unit"> {t.unit}</span>}
          </p>
          {t.note && <p className="fc-otile-note">{t.note}</p>}
        </li>
      ))}
    </ul>
  );
}
