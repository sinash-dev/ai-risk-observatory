import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Tabs } from '../components/ui/Tabs';
import { PageHeader } from '../components/ui/PageHeader';
import { lowerFirst } from '../components/ui/toolsLogic';
import '../components/ui/tools.css';
import { COMPARE, TOPICS } from '../data/compare';
import { compareCsv } from '../lib/compareTools';
import { FRAMEWORKS, FW_BY_ID, type FwId } from '../data/frameworks';
import { LAB_BY_ID } from '../data/labs';
import { setLens } from '../lib/lens';
import { url } from '../lib/util';
import { exportFile, textBlob } from '../lib/exportFile';
import { Bars } from './compare/Bars';
import { Grid } from './compare/StrengthGrid';
import { PairedRows } from './compare/PairedRows';
import { LEVEL } from './compare/logic';
import { gridPng } from './compare/png';
import './compare/compare.css';

export { moveCell } from './compare/StrengthGrid';

/** an example where each topic matters most */
const TOPIC_LAB: Record<string, string> = { transparency: 'chatbot', oversight: 'benefits', fairness: 'credit', risk: 'cv', data: 'foundation', genai: 'imagegen', incidents: 'devops-agent', enforcement: 'face', literacy: 'code', prohibited: 'emotion', redress: 'credit' };

export function Compare({ fw, query }: { fw?: string; query?: URLSearchParams }) {
  const qTopic = query?.get('topic');
  const [topic, setTopic] = useState(qTopic && TOPICS.some((t) => t.id === qTopic) ? qTopic : 'transparency');
  const fwHi = fw && FW_BY_ID[fw as FwId] ? (fw as FwId) : undefined;
  const t = TOPICS.find((x) => x.id === topic)!;
  const rows = FRAMEWORKS.map((f) => ({ f, cell: COMPARE[topic][f.id] })).sort((a, b) => b.cell[0] - a.cell[0]);
  const pick = (id: string, scroll = false) => { setTopic(id); if (scroll) document.getElementById('topic')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const lab = LAB_BY_ID[TOPIC_LAB[topic]];
  return (
    <div className="wrap cmp-page" style={{ padding: '30px 0 44px' }}>
      <PageHeader
        trail={fwHi ? [{ label: 'Rules' }, { to: '/compare', label: 'Compare' }, { label: FW_BY_ID[fwHi].short }] : [{ label: 'Rules' }, { label: 'Compare' }]}
        title={<>{FRAMEWORKS.length} frameworks, {TOPICS.length} questions</>}
        lead={<p>How firmly does each framework deal with transparency, human oversight, bias and the rest? Three bars mean a detailed binding rule; no bars mean the topic is not addressed.</p>}
      />

      <details className="rubric">
        <summary>How the scores work</summary>
        <ol start={0}>
          <li><b>0 · Not addressed.</b> The framework says nothing specific on the topic.</li>
          <li><b>1 · Guidance only.</b> Recommended practice, with no duty.</li>
          <li><b>2 · Required in some cases.</b> Binding for some uses or some organisations, or required inside a voluntary certification.</li>
          <li><b>3 · Detailed binding rule.</b> A specific requirement that applies generally where the law applies.</li>
        </ol>
        <p className="dim small">The strength scores are our editorial judgement to support learning, not a legal assessment.</p>
      </details>

      <section className="section" id="gaps">
        <h2>Gap finder</h2>
        <p className="muted" style={{ marginTop: 6, marginBottom: 18 }}>Topics where one framework is at least two levels firmer than another: the extra work for an organisation moving between them.</p>
        <PairedRows initial={fwHi ?? 'eu'} />
      </section>

      <section className="section" id="grid">
        <h2>Strength grid</h2>
        <div className="card" style={{ marginTop: 16, padding: '20px 20px 18px' }}>
          <div className="grid-tools">
            <div className="cmp-legend">
              {LEVEL.map((l, i) => <span key={l} className="small muted cmp-legend-i"><Bars lv={i} />{l}</span>)}
            </div>
            <div className="cmp-actions">
              <button className="btn btn-sm" onClick={() => exportFile('csv', textBlob(compareCsv(), 'text/csv;charset=utf-8'), 'ai-risk-explorer-compare.csv')}>Download CSV</button>
              <button className="btn btn-sm" onClick={gridPng}>Download PNG</button>
            </div>
          </div>
          <div style={{ marginTop: 14 }}><Grid topic={topic} setTopic={pick} fwHi={fwHi} /></div>
        </div>
      </section>

      <section className="section" id="topic">
        <Tabs label="Topics" tabs={TOPICS.map((x) => ({ id: x.id, label: x.label }))} active={topic} onChange={setTopic} shared={(
          <>
            <h2 style={{ marginTop: 22 }}>{t.label}</h2>
            <p className="muted" style={{ marginTop: 6 }}>{t.q}</p>
            {lab && <p className="small" style={{ marginTop: 8 }}>See this topic in a model: <a href={url(`/model/${lab.id}`)}>{lab.model}: {lab.app} →</a></p>}
            <div className="grid2" style={{ marginTop: 20 }}>
              <AnimatePresence mode="popLayout">
                {rows.map(({ f, cell }, i) => (
                  <motion.div layout key={topic + f.id} className="card card-pad" style={{ borderColor: f.id === fwHi ? 'color-mix(in srgb, var(--accent-tint) 50%, transparent)' : undefined }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.03 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <h3><a href={url(`/rules/${f.id}`)} style={{ color: 'inherit' }}>{f.short}</a></h3>
                      <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span className="dim small">{LEVEL[cell[0]]}</span><Bars lv={cell[0]} /></span>
                    </div>
                    <p className="muted small" style={{ marginTop: 8 }}>{cell[1]}</p>
                    {lab && <p className="small" style={{ marginTop: 8 }}><a href={url(`/model/${lab.id}`)} onClick={() => setLens(f.id)}>See {lowerFirst(lab.app)} through {f.short} →</a></p>}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )} />
      </section>
      <p className="dim small">The strength scores are our editorial judgement to support learning, not a legal assessment.</p>
    </div>
  );
}
