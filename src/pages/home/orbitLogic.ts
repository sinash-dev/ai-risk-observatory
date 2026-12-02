/** Pure geometry for the home map: the flat orbit's layout and the label placement shared with the 3D scene. No three.js here. */

export interface Box { x0: number; x1: number; y0: number; y1: number }

/** Two boxes are apart when they do not overlap at all (touching counts as apart). */
export const apart = (a: Box, b: Box) => a.x1 <= b.x0 || a.x0 >= b.x1 || a.y1 <= b.y0 || a.y0 >= b.y1;

export interface LabelItem { id: string; x: number; y: number; w: number; h: number; d: number }

/** The box of a label hung under its point. */
export const labelBox = (it: Pick<LabelItem, 'x' | 'y' | 'w' | 'h'>, gap: number): Box => ({ x0: it.x - it.w / 2, x1: it.x + it.w / 2, y0: it.y + gap, y1: it.y + gap + it.h });

/**
 * Which labels to show: the hovered one always, then the nearest first (smallest `d`), each only if its box stays inside
 * the frame (with `inset`), clears every obstacle (the core label, the key, the Pause button) and every label already
 * placed, up to `max` labels in all.
 */
export function placeLabels(items: readonly LabelItem[], o: { W: number; H: number; hover?: string | null; max: number; obstacles?: readonly Box[]; gap?: number; inset?: number }): Set<string> {
  const gap = o.gap ?? 6, inset = o.inset ?? 4;
  const order = [...items].sort((a, b) => (a.id === o.hover ? -1 : b.id === o.hover ? 1 : a.d - b.d));
  const placed: Box[] = [];
  const shown = new Set<string>();
  for (const it of order) {
    const b = labelBox(it, gap);
    if (it.id === o.hover) { shown.add(it.id); placed.push(b); continue; }
    if (shown.size >= o.max) break;
    const inside = b.x0 >= inset && b.x1 <= o.W - inset && b.y0 >= inset && b.y1 <= o.H - inset;
    if (!inside) continue;
    if (!(o.obstacles ?? []).every((x) => apart(b, x))) continue;
    if (!placed.every((x) => apart(b, x))) continue;
    shown.add(it.id);
    placed.push(b);
  }
  return shown;
}

/** The flat map's drawing: a 4:3 frame with four tilted rings round a core. */
export const FLAT = { W: 960, H: 720, CX: 480, CY: 346, RX: [150, 232, 314, 396] as const, TILT: 0.7, DOT: 30 } as const;

/** Starting angle per ring. The inner ring is turned so no dot sits right under the core and its label. */
const RING_OFFSET = [Math.PI / 2 + Math.PI / 8, Math.PI / 2 + 0.7, Math.PI / 2 + 1.4, Math.PI / 2 + 2.1];

export interface FlatPoint { id: string; ring: number; x: number; y: number; angle: number }

/** Places each example on its ring, evenly spaced. Still: no time. */
export function flatLayout(nodes: readonly { id: string; ring: number }[]): FlatPoint[] {
  const byRing = [0, 1, 2, 3].map((r) => nodes.filter((n) => n.ring === r));
  return nodes.map((n) => {
    const peers = byRing[n.ring] ?? [];
    const k = peers.findIndex((p) => p.id === n.id);
    const angle = (k / Math.max(1, peers.length)) * Math.PI * 2 + (RING_OFFSET[n.ring] ?? 0);
    const rx = FLAT.RX[n.ring] ?? FLAT.RX[3];
    return { id: n.id, ring: n.ring, angle, x: FLAT.CX + Math.cos(angle) * rx, y: FLAT.CY + Math.sin(angle) * rx * FLAT.TILT };
  });
}

/** Keeps a centred label of width `w` inside the drawing: the x to draw it at. */
export const clampLabelX = (x: number, w: number, W: number = FLAT.W, inset = 8) => Math.min(W - inset - w / 2, Math.max(inset + w / 2, x));
