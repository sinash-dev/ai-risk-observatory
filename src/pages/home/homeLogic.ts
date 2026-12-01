/** Pure helpers for the home page. */

/** The example groups left after the family filter. `all` (or an unknown key) shows every group. */
export function filterGroups<T extends { key: string }>(groups: readonly T[], key: string): T[] {
  if (key === 'all') return [...groups];
  const hit = groups.filter((g) => g.key === key);
  return hit.length ? hit : [...groups];
}

/** How many examples the groups hold, for the status line. */
export function countLabs(groups: readonly { labs: readonly unknown[] }[]): number {
  return groups.reduce((n, g) => n + g.labs.length, 0);
}
