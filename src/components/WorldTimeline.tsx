/** Worldwide timeline of AI rules: a vertical list by year, with links to each year. Nothing pins the scroll and nothing is clamped. */
import { Fragment, useMemo, useState } from 'react';
import { FRAMEWORKS, type FwId } from '../data/frameworks';
import { url } from '../lib/util';
import { Entry, EntryList } from './ui/Entry';
import { EventMark, TODAY_LABEL } from './Timeline';
import { byYear, worldEvents } from './worldTimelineModel';
import './timeline.css';

export function WorldTimeline() {
  const [filter, setFilter] = useState<FwId | 'all'>('all');
  const years = useMemo(() => byYear(worldEvents(FRAMEWORKS, filter, new Date())), [filter]);
  let todayShown = false;
  return (
    <div className="wt2">
      <div className="chips" role="group" aria-label="Filter the timeline by framework">
        <button className={`chip-btn ${filter === 'all' ? 'on' : ''}`} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
        {FRAMEWORKS.map((f) => (
          <button key={f.id} className={`chip-btn ${filter === f.id ? 'on' : ''}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.short}</button>
        ))}
      </div>
      <nav className="wt2-years" aria-label="Jump to a year">
        {years.map((y) => <a key={y.year} href={`#wt-${y.year}`} className="mono">{y.year}</a>)}
      </nav>
      {years.map((y) => (
        <section key={y.year} className="wt2-year" aria-labelledby={`wt-${y.year}`}>
          <h3 id={`wt-${y.year}`} className="wt2-y">{y.year}</h3>
          <EntryList label={`Dates in ${y.year}`} className="tl-list">
            {y.events.map((e) => {
              const marker = e.status !== 'past' && !todayShown;
              if (marker) todayShown = true;
              return (
                <Fragment key={e.id + e.date + e.text}>
                  {marker && <li className="tl-today mono">Today · {TODAY_LABEL}</li>}
                  <Entry
                    reference={e.date}
                    date
                    as="p"
                    title={<><a className="tag wt2-fw" href={url(`/rules/${e.id}`)}>{e.f}</a> {e.text}</>}
                    status={e.status === 'past' ? undefined : <EventMark date={e.date} status={e.status} />}
                  />
                </Fragment>
              );
            })}
          </EntryList>
        </section>
      ))}
    </div>
  );
}
