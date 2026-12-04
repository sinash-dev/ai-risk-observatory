/**
 * Category colours. Each is a CSS variable (01-tokens.css) with the same hex as the fallback, e.g. var(--c-severe, #b91c1c),
 * so canvas and WebGL, which cannot read CSS variables, get the same colour. All pass 4.5:1 on white.
 */
export const themed = (name: string, hex: string) => `var(--c-${name}, ${hex})`;

export const SEV = {
  severe: themed('severe', '#b91c1c'), high: themed('high', '#c2410c'), mid: themed('mid', '#8a5d00'), low: themed('low', '#047857'),
  info: themed('info', '#1d4ed8'), neutral: themed('neutral', '#475569'), soft: themed('soft', '#5b6678'),
};

/** the literal hex inside a themed colour: for WebGL and canvas, which cannot read CSS variables */
export function solid(c: string) {
  const m = c.match(/#[0-9a-fA-F]{6}\b/);
  return m ? m[0] : c;
}

/** the colour at a given opacity; works for hex and for themed CSS variables */
export const alpha = (c: string, a: number) => `color-mix(in srgb, ${c} ${Math.round(a * 100)}%, transparent)`;
