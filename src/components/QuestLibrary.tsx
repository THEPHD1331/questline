import { Fragment, useState } from 'react';
import { categories, difficultyPoints, roadmaps } from '../data/catalog';
import type { Task, Category } from '../types';
import { QuestCard, type Actions } from './QuestCard';

export function QuestLibrary({category, tasks, completed, ...actions}:Actions & {
  category:Category, tasks:Task[], completed:Set<string>
}) {
  const [tag,setTag] = useState(category === 'career' ? 'DSA' : 'All');
  const [filter,setFilter] = useState('');
  const [query,setQuery] = useState('');
  const [openOnly,setOpenOnly] = useState(false);
  const tiers = tag === 'Java' || tag === 'Database' ? roadmaps[tag] : undefined;
  const physical = category === 'physical';
  const scoped = tasks.filter(t => tag === 'All' || t.tag === tag);
  const visible = scoped.filter(t => (!openOnly || !completed.has(t.id)) &&
    (!filter || t.level === filter || String(t.tier) === filter) &&
    [t.title,t.group,t.tag].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const groups = new Map<string,Task[]>();
  for (const task of visible) {
    const name = tiers && task.tier ? 'Tier '+task.tier+' · '+tiers[task.tier-1][0] : task.group ?? task.tag;
    if (!groups.has(name)) groups.set(name,[]);
    groups.get(name)!.push(task);
  }
  return <>
    <nav className="quick-picks" aria-label="Quest category">
      {[...(physical ? ['All'] : []), ...categories[category]].map(t =>
        <button key={t} className="cut-btn btn-ghost" aria-pressed={tag === t} onClick={() => {
          setTag(t); setFilter(''); setQuery(''); setOpenOnly(false);
        }}>{t}</button>
      )}
    </nav>
    <div className="quest-filters">
      <label>Search<input className="sharp-input" type="search" placeholder="Title or topic" value={query} onChange={e => setQuery(e.target.value)}/></label>
      {(tag === 'DSA' || tiers) && <label>{tiers ? 'Tier' : 'Difficulty'}
        <select className="sharp-input" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All</option>
          {tiers ? tiers.map(([name],i) => <option key={name} value={i+1}>{i+1}. {name}</option>) :
            Object.keys(difficultyPoints).map(level => <option key={level}>{level}</option>)}
        </select>
      </label>}
      <button className="cut-btn btn-ghost" aria-pressed={openOnly} onClick={() => setOpenOnly(!openOnly)}>Remaining only</button>
    </div>
    <div className="workout-line">
      <strong>{tag === 'DSA' ? <a href="https://neetcode.io/practice/practice/neetcode150" target="_blank" rel="noopener noreferrer">NeetCode 150 ↗</a> : tiers ? tag+' roadmap' : physical ? 'Exercises' : tag+' concepts & problems'}</strong>
      <span>{scoped.filter(t => completed.has(t.id)).length} / {scoped.length} today</span>
    </div>
    {!visible.length && <p className="quest-empty">No quests match these filters.</p>}
    {physical ? <div className="quest-grid">{visible.map(task =>
      <QuestCard key={task.id} task={task} done={completed.has(task.id)} {...actions}/>
    )}</div> : [...groups].map(([name,rows],i) => <details className="quest-group" key={[tag,query,filter,name].join(':')} open={physical || i === 0 || !!query || !!filter}>
      <summary>{name}<span>{rows.length} quests</span></summary>
      <div className="quest-grid">
        {rows.map((task,j) => <Fragment key={task.id}>
          {tiers && rows[j-1]?.group !== task.group && <h4>{task.group}</h4>}
          <QuestCard task={task} done={completed.has(task.id)} {...actions}/>
        </Fragment>)}
      </div>
    </details>)}
  </>;
}
