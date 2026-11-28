import { reviewLabel } from '../lib/graphCore';

/**
 * "Draft – not yet reviewed" for any Obligation Graph item whose review status is not
 * human_reviewed or expert_verified. Renders nothing for reviewed items.
 */
export function ReviewBadge({ status }: { status: string }) {
  const label = reviewLabel(status);
  if (!label) return null;
  return <span className="pill draft" title="Drafted with AI help and not yet checked by a person">{label}</span>;
}
