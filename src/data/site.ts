import { siteConfig } from '../lib/siteConfig';

/** Custom domain without protocol, for example "example.com". Empty keeps GitHub Pages. */
export const CUSTOM_DOMAIN: string = '';

export const SITE = {
  name: 'AI Risk Explorer',
  /** content review date, shown in footer and guides */
  reviewed: '2026-11-07',
  repo: 'https://github.com/sinash-dev/ai-risk-observatory',
  /** canonical site URL; follows CUSTOM_DOMAIN (see src/lib/siteConfig.ts) */
  url: siteConfig(CUSTOM_DOMAIN).origin,
} as const;

/** "6 Nov 2026" */
export const fmtDate = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/*
 * Owner settings. Every value may be empty; the site then degrades cleanly:
 * - BRAND_NAME empty: no "by …" line anywhere.
 * - FORM_URL empty: calls to action use mailto:CONTACT_EMAIL.
 * - FORM_URL and CONTACT_EMAIL both empty: calls to action are not shown.
 * - NEWSLETTER_URL empty: no newsletter sign-up is shown.
 * - CUSTOM_DOMAIN empty: no CNAME file, the GitHub Pages URL stays canonical.
 */

/** Company or brand that runs the site, shown as "by BRAND_NAME". */
export const BRAND_NAME: string = '';
/** Brand website (https://…). Optional; the brand name links to it when set. */
export const BRAND_URL: string = '';
/** Address for enquiries. Used when FORM_URL is empty. */
export const CONTACT_EMAIL: string = '';
/** Enquiry form at an EU-hosted form service chosen by the operator (https://…). */
export const FORM_URL: string = '';
/** Sign-up page for the monthly "What changed" digest (https://…). */
export const NEWSLETTER_URL: string = '';
/** Name of the form service chosen by the operator. Shown on the privacy text when set; never invent one. */
export const FORM_PROCESSOR: string = '';
/** Name of the newsletter service chosen by the operator. Shown on the privacy text when set. */
export const NEWSLETTER_PROCESSOR: string = '';

/** Founding prices in euro, shown on /pricing. null means "on request". */
export const PRICING = {
  currency: 'EUR',
  assessmentFrom: 3000,
  trustKitReadinessFrom: 1500,
  trustKitKeepCurrentMonthly: 199,
  api: null,
} as const;

/** "€3,000" */
export const fmtEur = (n: number) => '€' + n.toLocaleString('en-GB');

/**
 * Where a call to action should go: the form if there is one, otherwise an email with a subject.
 * Returns null when neither is set, so callers render nothing.
 */
export function contactHref(subject: string, cfg: { form: string; email: string } = { form: FORM_URL, email: CONTACT_EMAIL }): string | null {
  if (cfg.form) return cfg.form;
  if (cfg.email) return `mailto:${cfg.email}?subject=${encodeURIComponent(subject)}`;
  return null;
}
