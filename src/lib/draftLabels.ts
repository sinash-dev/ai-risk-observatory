/**
 * Owner switch for the "Draft – not yet reviewed" label.
 *
 * To show the label again on every page, change the one word below from false to true
 * and rebuild the site. Nothing else needs to change; the review data is kept either way.
 */
const DEFAULT_SHOW_DRAFT_LABELS = false;

/* Unit tests set VITE_SHOW_DRAFT_LABELS=true (see .env.test). In scripts run with tsx there is no import.meta.env. */
const fromEnv = import.meta.env?.VITE_SHOW_DRAFT_LABELS as string | undefined;

export const SHOW_DRAFT_LABELS: boolean = fromEnv === 'true' ? true : fromEnv === 'false' ? false : DEFAULT_SHOW_DRAFT_LABELS;
