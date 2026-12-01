/** Pure helpers for the case library. */

/** A stable, readable fragment for a case, made from its title ("Moffatt v. Air Canada" becomes "moffatt-v-air-canada"). */
export function caseAnchor(title: string): string {
  const slug = title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `case-${slug || 'item'}`;
}
