import type { ReactNode } from 'react';
import { alpha, themed } from '../data/palette';

export const scale = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

export function AxisX({ x, y, ticks, fmt = String, label }: { x: (v: number) => number; y: number; ticks: number[]; fmt?: (v: number) => string; label?: string }) {
  return (
    <g fontSize="10" fill="var(--muted)" fontFamily="IBM Plex Mono">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={y} y2={y + 4} stroke="var(--line-strong)" />
          <text x={x(t)} y={y + 16} textAnchor="middle">{fmt(t)}</text>
        </g>
      ))}
      {label && <text x={x(ticks[ticks.length - 1])} y={y + 30} textAnchor="end" fill="var(--ink2)">{label}</text>}
    </g>
  );
}
export function AxisY({ x, y, ticks, fmt = String, w, label }: { x: number; y: (v: number) => number; ticks: number[]; fmt?: (v: number) => string; w: number; label?: string }) {
  return (
    <g fontSize="10" fill="var(--muted)" fontFamily="IBM Plex Mono">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x} x2={x + w} y1={y(t)} y2={y(t)} stroke="var(--line)" />
          <text x={x - 8} y={y(t) + 3} textAnchor="end">{fmt(t)}</text>
        </g>
      ))}
      {label && <text x={x} y={y(ticks[ticks.length - 1]) - 12} fill="var(--ink2)">{label}</text>}
    </g>
  );
}

export function VizHead({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
      <div style={{ fontSize: 12.5, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>{title}</div>
      {children}
    </div>
  );
}

/**
 * Simulation colours on white. Roles: A and B are the two population groups (the same pair in every simulation),
 * good / bad / warn are judgement colours, the rest are neutral series. Each is a token with its hex as fallback.
 */
export const C = {
  A: themed('info', '#1d4ed8'),
  B: themed('risk-fairness', '#be185d'),
  good: themed('low', '#047857'),
  bad: themed('severe', '#b91c1c'),
  warn: themed('mid', '#8a5d00'),
  info: themed('info', '#1d4ed8'),
  teal: themed('risk-robustness', '#0369a1'),
  violet: themed('tier-deep', '#6d28d9'),
  orange: themed('high', '#c2410c'),
  soft: themed('soft', '#5b6678'),
};

/** a paper-coloured outline behind SVG text, so labels stay readable where they cross lines or dots */
export const HALO = { stroke: 'var(--paper)', strokeWidth: 3, strokeLinejoin: 'round', paintOrder: 'stroke' } as const;

export function Flag({ tone, children }: { tone: 'bad' | 'good' | 'warn' | 'info'; children: ReactNode }) {
  const col = tone === 'bad' ? C.bad : tone === 'good' ? C.good : tone === 'warn' ? C.warn : C.info;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 999, color: col, background: tone === 'warn' ? 'var(--paper)' : alpha(col, 0.07), border: `1px solid ${alpha(col, 0.6)}`, fontFamily: 'var(--mono)' }}>
      <span className="dot" style={{ background: col, width: 6, height: 6 }} />
      {children}
    </span>
  );
}

/** standard normal CDF */
export function phi(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
