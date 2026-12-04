/**
 * Colours for the WebGL scenes, which cannot read CSS variables. Each is the hex of a token in src/styles/01-tokens.css
 * (named beside it) or a step derived from one, so the 3D pictures match the page, its keys and its swatches.
 * Kept in src/three so the scene chunks import no page code.
 */
/** --stage-void: the figure panel behind the home map (fog fades to it) */
export const PANEL = '#f6f8fc';
/** --ink and --ink-head: outlines, the selected ring, shadow tint */
export const INK = '#0b1220';
export const INK_HEAD = '#0a1b3d';
/** --accent: the core of the home map, arcs, the explored dot */
export const ACCENT = '#1d4ed8';
/** --accent-hover: the core's outline */
export const ACCENT_DEEP = '#1e3a8a';
/** --accent-tint / --stage-glow: soft halos only (never text) */
export const ACCENT_TINT = '#3b82f6';
/** --line-strong: quiet strokes that still pass 3:1 on the panel (the satellite orbit) */
export const LINE_STRONG = '#6f7b91';

/** The globe: a pale cool ocean, land a clear mid-tone, darker borders. */
export const OCEAN = '#eef3f9';
export const LAND = '#c3cddb';
export const BORDER = '#7b879c';
export const GRATICULE = 'rgba(29, 78, 216, 0.10)';
/** the frameworks with no marker of their own (same grey as the legend's .fw-swatch-other) */
export const OTHER = '#7c838e';
