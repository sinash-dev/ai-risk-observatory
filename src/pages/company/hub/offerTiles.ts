import type { OfferTile } from '../../../components/companies/OfferTiles';
import { OFFERS, OFFER_COLUMNS, type OfferId } from '../../../data/companies/hub';

/** The tiles for the three offers, read from the same data as the hub columns: name, route, status and the price line. `note: false` leaves out the line under the price (the hub columns show it right below). */
export function offerTiles(opts: { note?: boolean; order?: readonly OfferId[] } = {}): OfferTile[] {
  const { note = true, order = OFFER_COLUMNS.map((c) => c.id) } = opts;
  return order.map((id) => {
    const o = OFFERS[id];
    const c = OFFER_COLUMNS.find((x) => x.id === id)!;
    return { id, name: o.name, to: o.to, availability: o.availability, price: c.price.value, unit: c.price.unit, note: note ? c.price.note : undefined };
  });
}
