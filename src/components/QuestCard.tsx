import { useState } from 'react';
import {
  Activity, ArrowUpFromLine, BicepsFlexed, Binary, Braces, Check, Code2, Coffee,
  Database, Dumbbell, ExternalLink, Footprints, GitBranch, GitFork, HeartPulse,
  Layers, ListOrdered, MoveHorizontal, MoveVertical, Network, PersonStanding, Plus,
  RotateCcw, Route, Server, Workflow, Zap, type LucideIcon,
} from 'lucide-react';
import { preview, unit, type Draft } from '../data/catalog';
import type { Task } from '../types';
import type { Workout } from '../progress';
import { Amount, type Save } from './QuestEditor';

export interface Actions {
  complete:(task:Task)=>void;
  undo:(id:string)=>void;
  templates: Workout[];
  save: Save;
  extras: Task[];
}

const categoryIcons: Record<string, LucideIcon> = {
  Pushups: MoveVertical, Running: Footprints, Arms: BicepsFlexed, Back: ArrowUpFromLine,
  Chest: MoveHorizontal, Legs: PersonStanding, Shoulder: Dumbbell, Misc: HeartPulse,
  DSA: Braces, LLD: Workflow, HLD: Server, Java: Coffee, Database,
};
const topicIcons: Record<string, LucideIcon> = {
  'Arrays & Hashing': ListOrdered, 'Binary Search': Binary, 'Bit Manipulation': Binary,
  'Linked List': GitFork, Trees: GitBranch, Tries: GitBranch, Stack: Layers,
  Graphs: Network, 'Advanced Graphs': Network, Backtracking: Route,
};

export function QuestCard({task,done,complete,undo,revise,templates,save,extras}:Actions & {
  task:Task, done:boolean, revise?:(task:Task)=>void
}) {
  const [draft,setDraft] = useState<Draft>(task);
  const [panel,setPanel] = useState<'repeat'|'template'>();
  const [target,setTarget] = useState('');
  const [name,setName] = useState('');
  const [notice,setNotice] = useState('');
  const physical = task.category === 'physical';
  const Icon = topicIcons[task.group ?? ''] ?? categoryIcons[task.tag] ?? (physical ? Activity : Code2);
  const sets = extras.filter(t => t.repeatOf === task.id);
  const total = sets.reduce((n,t) => n+t.exp,task.exp);
  const quantity = sets.reduce((n,t) => n+(t.quantity ?? 0),task.quantity ?? 0);
  const editable = !done && task.id.startsWith('exercise-');
  const reward = editable || panel ? preview(draft) : task;
  const detail = [physical && task.tag === task.title ? 'Daily workout' : task.tag,task.level,task.tier && 'Tier '+task.tier].filter(Boolean).join(' · ');
  const available = templates.filter(t => t.tasks.length < 30);
  const selected = available.find(w => w.id === target);

  function toggle(mode:'repeat'|'template') {
    setNotice('');
    if (!editable) setDraft(task);
    setTarget(available[0]?.id ?? '');
    setPanel(panel === mode ? undefined : mode);
  }

  async function submit() {
    if (!reward) return;
    const fields = {id:task.id, quantity:reward.quantity, misc:reward.misc};
    if (panel === 'repeat') {
      if (await save({action:'repeat',...fields,index:sets.length})) {
        setNotice('Set logged · +'+reward.exp+' EXP');
        setPanel(undefined);
      }
    } else if (panel === 'template') {
      const ok = selected ? await save({action:'append',templateId:selected.id,...fields})
        : await save({action:'template',template:{id:'workout-'+Date.now(),name,tasks:[reward]}});
      if (ok) {
        setNotice('Added to '+(selected?.name ?? name.trim()));
        setPanel(undefined);
        setName('');
      }
    }
  }

  return <article className={'quest-card '+task.category+(done ? ' checked' : '')}>
    <div className="quest-top">
      <span className="card-icon" aria-hidden="true"><Icon size={23}/></span>
      {done && <span className="quest-done"><Check size={15}/> Done</span>}
      {(task.scoring || done) && <b><Zap size={14} fill="currentColor"/>{done ? total+' EXP' : reward ? '+'+reward.exp+' EXP' : '—'}</b>}
    </div>
    <div className="quest-content">
      <div className="quest-name">
        <small>{detail}</small>
        <h3>{task.title}</h3>
        {task.description && <p>{task.description}</p>}
        {task.link && <a href={task.link} target="_blank" rel="noopener noreferrer">LeetCode <ExternalLink size={12}/></a>}
        {physical && !editable && task.scoring && <p>{done && (sets.length+1)+(sets.length ? ' sets' : ' set')}
          {quantity > 0 && (done ? ' · ' : '')+quantity+' '+unit(task.tag)}</p>}
      </div>
      {editable && <Amount value={draft} change={setDraft}/>}
      {panel && <div className="card-panel">
        <strong>{panel === 'repeat' ? 'Another set' : 'Add to template'}</strong>
        {panel === 'template' && <>
          <label>Workout<select className="sharp-input" value={target} onChange={e => setTarget(e.target.value)}>
            {available.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            <option value="">Create new template</option>
          </select></label>
          {!selected && <label>Template name<input className="sharp-input" maxLength={80} value={name} onChange={e => setName(e.target.value)}/></label>}
        </>}
        {!editable && <Amount value={draft} change={setDraft}/>}
        <button className="cut-btn btn-primary" disabled={!reward || (panel === 'template' && !selected && !name.trim())} onClick={submit}>
          {panel === 'repeat' ? 'Log set · +'+(reward?.exp ?? 0)+' EXP' : 'Save to template'}
        </button>
        <button className="cut-btn btn-ghost" onClick={() => setPanel(undefined)}>Cancel</button>
      </div>}
      {!panel && <>
        {(!task.scoring && !done) ? <button className="cut-btn btn-ghost" onClick={() => revise?.(task)}>Set category</button> :
          done ? task.scoring ? <div className="card-actions">
            {physical && <button className="cut-btn btn-primary" onClick={() => toggle('repeat')}><Plus size={16}/> Do more</button>}
            <button className="cut-btn btn-ghost" onClick={() => {setNotice('');undo(task.id);}}><RotateCcw size={14}/> {sets.length ? 'Undo set' : 'Undo'}</button>
          </div> : <span>Archived</span> :
          <button disabled={!reward} className="cut-btn btn-primary" onClick={() => {setNotice(''); if (reward) complete({...reward,id:task.id});}}><Check size={16}/> Complete</button>}
        {physical && task.scoring && <button className="cut-btn btn-ghost" disabled={!reward} onClick={() => toggle('template')}><Layers size={15}/> Add to template</button>}
      </>}
      {notice && <small role="status">{notice}</small>}
    </div>
  </article>;
}
