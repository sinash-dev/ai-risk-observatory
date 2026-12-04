import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../../components/companies/icons';
import { TIERS } from '../../data/risks';
import { url } from '../../lib/util';
import type { UniverseNode } from '../../three/Universe';
import { FLAT, clampLabelX, flatLayout } from './orbitLogic';
import './flat-orbit.css';

/** Where each family sits in the drawing (interface words; the same order as the 3D rings). */
export const RING_WORD = ['Inner ring', 'Second ring', 'Third ring', 'Outer ring'] as const;
/** Interface word on the core of both maps. */
export const CORE_WORD = 'Your AI system';

const { W, H, CX, CY, RX, TILT, DOT } = FLAT;

function hexagon(x: number, y: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
}

/**
 * The flat map: shown on phones, with reduced motion, data saver or without WebGL, and as the first paint everywhere.
 * Everything is still (no time, no per-frame work); it changes only when a family or an example is chosen. Pick a family
 * to light its ring and list its examples; pick an example (or tap its dot) to see its card with a link to it.
 */
export function FlatOrbit({ nodes, rings }: { nodes: UniverseNode[]; rings: string[] }) {
  const [fam, setFam] = useState<number | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const pts = useMemo(() => flatLayout(nodes), [nodes]);
  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const picked = pick ? byId.get(pick) : undefined;
  const pickedPt = pick ? pts.find((p) => p.id === pick) : undefined;
  // far side first, so nearer dots cover farther ones
  const order = [...pts].sort((a, b) => a.y - b.y);
  const choose = (id: string) => { const n = byId.get(id); if (!n) return; setPick(id); setFam(n.ring); };
  const toggleFam = (r: number) => { setFam((f) => (f === r ? null : r)); setPick(null); };
  const labelW = picked ? picked.short.length * 17 + 24 : 0;
  // a chosen example's card can sit below the fold of the side panel or the page: bring it into view at once (no smooth scroll)
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => { if (pick) card.current?.scrollIntoView?.({ block: 'nearest' }); }, [pick]);

  return (
    <div className="hf" data-fam={fam ?? undefined}>
      <div className="hf-view">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="All models orbiting from classical machine learning in the centre to AI agents at the edge">
          <defs>
            <radialGradient id="hf-core"><stop offset="0" stopColor="var(--accent-tint)" stopOpacity=".22" /><stop offset=".45" stopColor="var(--accent-tint)" stopOpacity=".08" /><stop offset="1" stopColor="var(--accent-tint)" stopOpacity="0" /></radialGradient>
            <radialGradient id="hf-glow"><stop offset=".45" stopColor="var(--accent-tint)" stopOpacity=".5" /><stop offset="1" stopColor="var(--accent-tint)" stopOpacity="0" /></radialGradient>
            <radialGradient id="hf-shadow"><stop offset="0" stopColor="var(--ink-head)" stopOpacity=".2" /><stop offset="1" stopColor="var(--ink-head)" stopOpacity="0" /></radialGradient>
          </defs>
          <ellipse cx={CX} cy={CY} rx={150} ry={150 * TILT} fill="url(#hf-core)" />
          {RX.map((rx, i) => (
            <ellipse key={rx} className={`hf-ring-line${fam === i ? ' on' : ''}`} cx={CX} cy={CY} rx={rx} ry={rx * TILT} fill="none" style={{ stroke: `color-mix(in srgb, ${rings[i]} 80%, var(--ink-head))` }} strokeDasharray="4 8" />
          ))}
          <circle cx={CX} cy={CY} r="17" fill="var(--accent)" stroke="var(--accent-hover)" strokeWidth="2" />
          <circle cx={CX} cy={CY} r="28" fill="none" stroke="var(--accent)" strokeOpacity=".55" strokeWidth="2" />
          <text x={CX} y={CY + 54} textAnchor="middle" className="hf-core-t" fontSize={24} strokeWidth={8}>{CORE_WORD}</text>
          {order.map((p) => {
            const n = byId.get(p.id)!;
            const on = pick === n.id;
            const dim = fam !== null && fam !== n.ring;
            const r = on ? DOT * 1.25 : DOT;
            return (
              <g key={n.id} className={`hf-node hf-r${n.ring}${on ? ' on' : ''}${dim ? ' dim' : ''}`} onClick={() => choose(n.id)}>
                {/* a soft cool shadow under each dot: depth on the light panel */}
                <ellipse cx={p.x} cy={p.y + r * 1.05} rx={r * 1.1} ry={r * 0.32} fill="url(#hf-shadow)" />
                {n.explored && <circle cx={p.x} cy={p.y} r={r * 1.9} fill="url(#hf-glow)" opacity=".5" />}
                {n.ring === 2 && <circle cx={p.x} cy={p.y} r={r * 1.75} fill={n.color} opacity=".1" />}
                {n.ring === 2 && <circle cx={p.x} cy={p.y} r={r * 1.4} fill={n.color} opacity=".16" />}
                {n.ring === 1 && <circle cx={p.x} cy={p.y} r={r * 1.32} fill={n.color} fillOpacity=".12" stroke={n.color} strokeOpacity=".6" strokeWidth="1.5" />}
                {n.ring === 3 && <polygon points={hexagon(p.x, p.y, r * 1.38)} fill={n.color} fillOpacity=".06" stroke={n.color} strokeWidth="2.5" />}
                {/* classical models are solid (matte, as in 3D) with a white letter; the others keep a white face and a letter in ink or their colour */}
                <circle cx={p.x} cy={p.y} r={r} className="hf-body" fill={n.ring === 0 ? n.color : 'var(--paper)'} stroke={n.color} strokeWidth={on ? 5 : 3} />
                {n.ring === 1 && <circle cx={p.x} cy={p.y} r={r * 0.5} fill={n.color} opacity=".45" />}
                <text x={p.x} y={p.y + 8} textAnchor="middle" className="hf-glyph" fontSize={27} fill={n.ring === 0 ? 'var(--paper)' : n.ring === 1 ? 'var(--ink)' : n.color}>{n.glyph}</text>
                {n.explored && <circle cx={p.x + r * 0.78} cy={p.y - r * 0.78} r="8" fill="var(--accent)" stroke="var(--paper)" strokeWidth="2" />}
              </g>
            );
          })}
          {picked && pickedPt && (
            <text x={clampLabelX(pickedPt.x, labelW)} y={Math.min(H - 12, pickedPt.y + DOT * 1.25 + 40)} textAnchor="middle" className="hf-label" fontSize={34} strokeWidth={10}>{picked.short}</text>
          )}
        </svg>
      </div>
      <div className="hf-panel">
        <div className="hf-fams" role="group" aria-label="AI families">
          {TIERS.map((t, i) => (
            <button key={t.id} type="button" className="hf-fam" aria-pressed={fam === i} onClick={() => toggleFam(i)}>
              <span className="swatch hf-sw" style={{ background: t.color }} aria-hidden="true" />
              <span className="hf-fam-t"><span className="hf-ring">{RING_WORD[i]}</span> {t.label}</span>
            </button>
          ))}
        </div>
        {fam !== null && (
          <ul className="hf-exs" aria-label={TIERS[fam].label}>
            {nodes.filter((n) => n.ring === fam).map((n) => (
              <li key={n.id}>
                <button type="button" className="hf-ex" aria-pressed={pick === n.id} onClick={() => setPick(n.id)}>{n.short}</button>
              </li>
            ))}
          </ul>
        )}
        <div className="hf-card-slot" aria-live="polite">
          {picked && (
            <div className="hf-card" ref={card}>
              <a className="hf-card-t" href={url(`/model/${picked.id}`)}>{picked.title}<Icon name="arrow" size={18} className="ico-end" /></a>
              <span className="hf-card-app">Example: {picked.app}</span>
              <span className="hf-card-st"><span className="swatch" style={{ background: picked.color }} aria-hidden="true" />{picked.status}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
