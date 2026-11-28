/** Short plain-language text for graph data. No JSON import. */

/** "1 duty applies" or "12 duties apply". */
export function dutiesText(count: number): string {
  return count === 1 ? '1 duty applies' : `${count} duties apply`;
}
