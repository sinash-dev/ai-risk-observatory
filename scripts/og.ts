/** Open Graph images (1200×630 PNG) rendered from an SVG template with resvg. */
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { RouteMeta } from '../src/data/routes';

/* the light theme's tokens (src/styles/01-tokens.css), as literals: resvg reads no CSS variables */
const ACCENT = '#1d4ed8', WHITE = '#ffffff', PAPER2 = '#f5f7fb', INK_HEAD = '#0a1b3d', MUTED = '#3f4b5f', DIM = '#55627a', RUBRIC = '#b43c0a', LINE = '#dbe0ea', LINE_STRONG = '#6f7b91';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** route colours may be written as var(--token, #hex); resvg needs the hex */
const literal = (c: string) => c.match(/#[0-9a-fA-F]{6}\b/)?.[0] ?? ACCENT;

/** Greedy word wrap by approximate character width. */
function wrap(text: string, max: number, lines: number) {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if ((cur + ' ' + w).trim().length > max) { out.push(cur.trim()); cur = w; } else cur += ' ' + w;
    if (out.length === lines) break;
  }
  if (out.length < lines && cur.trim()) out.push(cur.trim());
  if (out.length === lines && text.length > out.join(' ').length + 2) out[lines - 1] = out[lines - 1].replace(/[,.;:]?\s*\S*$/, '') + '…';
  return out;
}

function svg(title: string, subtitle: string, bar: string) {
  const t = wrap(title, 30, 3);
  const st = wrap(subtitle, 62, 3);
  const ty = 250 - (t.length - 1) * 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${WHITE}"/>
  <rect y="548" width="1200" height="82" fill="${PAPER2}"/>
  <rect x="0" y="0" width="14" height="630" fill="${literal(bar)}"/>
  <g transform="translate(80 70)">
    <rect width="64" height="64" rx="14" fill="${WHITE}" stroke="${LINE_STRONG}" stroke-width="1.5"/>
    <circle cx="32" cy="32" r="17" fill="none" stroke="${ACCENT}" stroke-width="3.5" stroke-dasharray="6 4"/>
    <circle cx="32" cy="32" r="6" fill="${INK_HEAD}"/>
    <circle cx="47" cy="22" r="4.5" fill="${RUBRIC}"/>
    <text x="84" y="42" font-size="28" font-weight="700" fill="${INK_HEAD}">AI Risk Explorer</text>
  </g>
  ${t.map((l, i) => `<text x="80" y="${ty + i * 68}" font-size="58" font-weight="700" fill="${INK_HEAD}">${esc(l)}</text>`).join('\n  ')}
  ${st.map((l, i) => `<text x="80" y="${ty + t.length * 68 + 30 + i * 40}" font-size="28" fill="${MUTED}">${esc(l)}</text>`).join('\n  ')}
  <line x1="14" y1="548" x2="1200" y2="548" stroke="${LINE}"/>
  <text x="80" y="597" font-size="24" fill="${DIM}">AI Risk Explorer · Training resource</text>
</svg>`;
}

export async function renderOgImages(routes: RouteMeta[], outDir: string) {
  mkdirSync(outDir, { recursive: true });
  const font = { loadSystemFonts: true, defaultFontFamily: process.platform === 'win32' ? 'Segoe UI' : 'DejaVu Sans' };
  const seen = new Set<string>();
  let n = 0;
  const jobs: { slug: string; title: string; sub: string; bar: string }[] = [
    { slug: 'default', title: 'How AI systems go wrong, and what the rules say', sub: 'Working simulations of real AI uses, mapped to the EU AI Act, US law, NIST, ISO/IEC 42001, OWASP, GDPR and Asian frameworks.', bar: ACCENT },
  ];
  for (const r of routes) {
    if (r.og === 'default' || seen.has(r.og)) continue;
    seen.add(r.og);
    jobs.push({ slug: r.og, title: r.title.replace(/: guide$/, ''), sub: r.description, bar: r.color ?? ACCENT });
  }
  for (const j of jobs) {
    const png = new Resvg(svg(j.title, j.sub, j.bar), { font, fitTo: { mode: 'width', value: 1200 } }).render().asPng();
    writeFileSync(join(outDir, `${j.slug}.png`), png);
    n++;
  }
  return n;
}
