/** Pure helpers for the controls crosswalk: which frameworks are columns by default, and the remembered choice. */
import { cellText, type XCell } from '../../lib/crosswalkGraph';

/** The columns shown on first load; the rest sit behind "Show all". */
export const CORE_IDS = ['eu', 'gdpr', 'nist', 'iso'] as const;
export const SHOW_ALL_KEY = 'are-crosswalk-all';

type Store = Pick<Storage, 'getItem' | 'setItem'> | null | undefined;

/** True when the visitor chose "Show all" earlier. Storage may be blocked or missing: then the default holds. */
export function readShowAll(store?: Store): boolean {
  try {
    const s = store === undefined ? globalThis.localStorage : store;
    return s?.getItem(SHOW_ALL_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeShowAll(on: boolean, store?: Store): void {
  try {
    const s = store === undefined ? globalThis.localStorage : store;
    s?.setItem(SHOW_ALL_KEY, on ? '1' : '0');
  } catch {
    /* storage blocked: the choice lasts for this visit only */
  }
}

/** The framework ids to show as columns. Ids that are not in `allIds` are dropped; an empty result falls back to all. */
export function initialShown<T extends string>(allIds: readonly T[], showAll: boolean): T[] {
  if (showAll) return [...allIds];
  const core = allIds.filter((id) => (CORE_IDS as readonly string[]).includes(id));
  return core.length ? core : [...allIds];
}

/** Label of the button that switches between the default columns and every column. */
export function showAllLabel(total: number, all: boolean, core: number): string {
  return all ? `Show only ${core}` : `Show all ${total}`;
}

/**
 * One sentence of text for a row about the frameworks that are not columns right now, so a screen reader still
 * gets every cell. Empty when nothing is hidden.
 */
export function hiddenSummary(cells: Record<string, XCell>, hidden: readonly { id: string; short: string }[]): string {
  if (!hidden.length) return '';
  return `Also, not shown as columns: ${hidden.map((f) => `${f.short}: ${cells[f.id] ? cellText(cells[f.id]) : 'no mapping'}`).join('. ')}.`;
}
