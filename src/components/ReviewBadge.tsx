import { reviewLabel } from '../lib/graphCore';
import { Status } from './ui/Status';

/**
 * "Draft – not yet reviewed" for any Obligation Graph item whose review status is not
 * human_reviewed or expert_verified. Renders nothing for reviewed items.
 */
export function ReviewBadge({ status }: { status: string }) {
  const label = reviewLabel(status);
  if (!label) return null;
  // `pill draft` stays: other specs and styles find the badge by it.
  return <Status tone="draft" label={label} title="Drafted with AI help and not yet checked by a person" className="pill draft" />;
}
