import { useEffect, useId, useRef, useState } from 'react';
import { Icon, WHO_ICON, WHO_LABEL } from './icons';
import { allOpen, stepAnchor, toggleAll, toggleId } from './logic';
import { RichText } from './RichText';
import type { ProcessStep, Who } from './types';

export function WhoTag({ who }: { who: Who }) {
  return (
    <span className={`fc-who fc-who-${who}`}>
      <Icon name={WHO_ICON[who]} size={16} />
      <span className="sr-only">Who: </span>
      {WHO_LABEL[who]}
    </span>
  );
}

/**
 * The process, step by step. Vertical list on every width; on wide containers an overview strip of
 * links sits above it. Each step always shows its title, who, duration and output. The rest
 * (what happens, what to prepare, details) opens with the step heading button, or all at once.
 */
export function ProcessTimeline({ steps, idPrefix = 'step', defaultExpanded = false, label = 'Process steps' }: {
  steps: ProcessStep[]; idPrefix?: string; defaultExpanded?: boolean; label?: string;
}) {
  const ids = steps.map((s) => s.id);
  const [open, setOpen] = useState<Set<string>>(() => new Set(defaultExpanded ? ids : []));
  const [jump, setJump] = useState<string | null>(null);
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const everyOpen = allOpen(open, ids);

  // Open a step when the page loads with its fragment, or the fragment changes.
  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(location.hash.replace(/^#/, ''));
      const step = steps.find((s) => stepAnchor(idPrefix, s.id) === h);
      if (step) { setOpen((o) => new Set(o).add(step.id)); setJump(step.id); }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPrefix, ids.join(',')]);

  useEffect(() => {
    if (!jump) return;
    const el = document.getElementById(stepAnchor(idPrefix, jump));
    if (el) {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      el.querySelector<HTMLElement>('button.fc-step-btn')?.focus({ preventScroll: true });
    }
    setJump(null);
  }, [jump, idPrefix]);

  return (
    <div className="fc-timeline" ref={root}>
      <nav className="fc-overview" aria-label={`${label}, overview`}>
        <ol>
          {steps.map((s, n) => (
            <li key={s.id}>
              <a href={`#${stepAnchor(idPrefix, s.id)}`}
                onClick={(e) => { e.preventDefault(); history.replaceState(history.state, '', `#${stepAnchor(idPrefix, s.id)}`); setOpen((o) => new Set(o).add(s.id)); setJump(s.id); }}>
                <span className="fc-ov-n">{n + 1}</span>
                <span className="fc-ov-t">{s.title}</span>
                <span className="fc-ov-w"><Icon name={WHO_ICON[s.who]} size={14} />{WHO_LABEL[s.who]}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="fc-tl-tools no-print">
        <p className="small muted">{steps.length} {steps.length === 1 ? 'step' : 'steps'}. Title, who, duration and output are always shown.</p>
        <button type="button" className="btn fc-expand" onClick={() => setOpen(toggleAll(open, ids))}>
          {everyOpen ? 'Collapse all steps' : 'Expand all steps'}
        </button>
      </div>
      <ol className="fc-steps" aria-label={label}>
        {steps.map((s, n) => {
          const isOpen = open.has(s.id);
          const panel = `${uid}-${s.id}`;
          return (
            <li key={s.id} id={stepAnchor(idPrefix, s.id)} className={`fc-step${isOpen ? ' open' : ''}`}>
              <span className="fc-step-n" aria-hidden="true">{n + 1}</span>
              <div className="card fc-step-card">
                <h3 className="fc-step-h">
                  <button type="button" className="fc-step-btn" aria-expanded={isOpen} aria-controls={panel} onClick={() => setOpen(toggleId(open, s.id))}>
                    <span className="sr-only">Step {n + 1}: </span>
                    <span className="fc-step-title">{s.title}</span>
                    <Icon name="chevron" size={20} className="fc-chev" />
                  </button>
                </h3>
                <ul className="fc-step-meta">
                  <li><WhoTag who={s.who} /></li>
                  <li className="fc-dur"><Icon name="clock" size={16} /><span className="sr-only">Typical duration: </span>{s.duration}</li>
                  <li className="fc-out"><Icon name="output" size={16} /><span className="fc-out-l">Output</span><RichText text={s.output} inline /></li>
                </ul>
                <div id={panel} className="fc-panel" hidden={!isOpen}>
                  <dl className="fc-step-dl">
                    <div><dt>What happens</dt><dd><RichText text={s.what} /></dd></div>
                    <div><dt>What to prepare</dt><dd><RichText text={s.prepare} /></dd></div>
                    {s.details && <div><dt>In more detail</dt><dd><RichText text={s.details} /></dd></div>}
                  </dl>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
