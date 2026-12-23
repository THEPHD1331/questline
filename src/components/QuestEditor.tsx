import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { preview, catalog, categories, difficultyPoints, rate, roadmaps, tierPoints, unit, type Draft } from '../data/catalog';
import type { Category, Task } from '../types';
import type { Change } from '../progress';

export type Save = (change:Change) => Promise<boolean>;

export function Amount({value, change}: {value:Draft, change:(next:Draft)=>void}) {
  const {tag} = value;
  if (tag === 'Misc') return <label>Reward
    <select className="sharp-input" value={value.misc} onChange={e => change({...value, misc:Number(e.target.value)})}>
      {[2,4,5].map(n => <option key={n} value={n}>{n} EXP</option>)}
    </select>
  </label>;
  if (value.category === 'physical') return <label>{unit(tag)} · {rate(tag)} EXP each
    <input className="sharp-input" type="number" required min={1} max={tag === 'Running' ? 1440 : 10000}
      value={value.quantity ?? ''} onChange={e => change({...value,quantity:e.target.value ? Number(e.target.value) : undefined})}/>
  </label>;
  if (tag === 'DSA') return <label>Difficulty
    <select className="sharp-input" value={value.level} onChange={e => change({...value,level:e.target.value as Task['level']})}>
      {Object.entries(difficultyPoints).map(([level,exp]) => <option key={level} value={level}>{level} · {exp} EXP</option>)}
    </select>
  </label>;
  if (tag === 'Java' || tag === 'Database') return <label>Roadmap tier
    <select className="sharp-input" value={value.tier} onChange={e => change({...value,tier:Number(e.target.value)})}>
      {roadmaps[tag].map(([name],i) => <option key={name} value={i+1}>{i+1}. {name} · {tierPoints[tag][i]} EXP</option>)}
    </select>
  </label>;
  return null;
}

function defaults(category:Category, tag:string):Draft {
  return {category, tag, title:'', quantity:10, misc:2, tier:1, level:'Easy', description:''};
}

export function QuestEditor({category, onSave, finished, workout=false, legacy, savedExercises=[]}:{
  category:Category, onSave:Save, finished:()=>void, workout?:boolean, legacy?:Task, savedExercises?:Task[]
}) {
  const [draft,setDraft] = useState<Draft>(() => ({
    ...defaults(category,categories[category][0]), title:legacy?.title ?? '', description:legacy?.description ?? '',
  }));
  const [items,setItems] = useState<Task[]>([]);
  const [name,setName] = useState('');
  const task = preview(draft);
  const exercises = catalog.filter(t => t.category === 'physical' && t.tag === draft.tag);
  const total = items.reduce((sum,t) => sum+t.exp,0);

  return <section className="cut-card quest-editor">
    <h2 className="font-display">{workout ? 'BUILD A WORKOUT' : legacy ? 'UPDATE QUEST' : 'NEW QUEST'}</h2>
    {workout && <label>Template name
      <input className="sharp-input" maxLength={80} placeholder="Morning circuit" value={name} onChange={e => setName(e.target.value)}/>
    </label>}
    {workout && savedExercises.length > 0 && <label>Copy a personal exercise
      <select className="sharp-input" value="" onChange={e => {
        const saved = savedExercises.find(t => t.id === e.target.value);
        if (saved) setDraft({...saved});
      }}>
        <option value="">Choose a saved quest to adjust and add</option>
        {savedExercises.map(t => <option key={t.id} value={t.id}>{t.tag} · {t.title} · {t.exp} EXP</option>)}
      </select>
    </label>}
    {items.map((t,i) => <div className="workout-line" key={i}>
      <span>{i+1}. {t.title} {t.quantity && ' · '+t.quantity+' '+unit(t.tag)}</span>
      <b>+{t.exp} EXP</b>
      <button className="cut-btn btn-ghost" aria-label={'Remove '+t.title} onClick={() => setItems(items.filter((_,j) => j !== i))}><Trash2 size={15}/></button>
    </div>)}
    <form onSubmit={async e => {
      e.preventDefault();
      if (!task || !draft.title.trim()) return;
      if (workout) {
        setItems([...items,task]);
        setDraft(defaults(category,draft.tag));
      } else if (await onSave({action:'add',replace:legacy?.id,task:{...task,id:'custom-'+category+'-'+Date.now()}})) finished();
    }}>
      <div className="quest-fields">
        <label>Category
          <select className="sharp-input" value={draft.tag} onChange={e => setDraft({...defaults(category,e.target.value),title:exercises.some(t => t.title === draft.title) ? '' : draft.title,description:draft.description})}>
            {categories[category].map(tag => <option key={tag}>{tag}</option>)}
          </select>
        </label>
        <Amount value={draft} change={setDraft}/>
      </div>
      {category === 'physical' && <div className="quick-picks">{exercises.map(t =>
        <button type="button" className="cut-btn btn-ghost" key={t.id} onClick={() => setDraft({...draft,title:t.title})}>{t.title}</button>
      )}</div>}
      <label>Quest title
        <input required maxLength={120} className="sharp-input" value={draft.title} onChange={e => setDraft({...draft,title:e.target.value})}
          placeholder={category === 'physical' ? 'Choose above or name an exercise' : 'Problem or concept'}/>
      </label>
      <label>Notes (optional)
        <textarea className="sharp-input" rows={2} maxLength={500} value={draft.description} onChange={e => setDraft({...draft,description:e.target.value})}/>
      </label>
      <div className="workout-line">
        <b>{task ? '+'+task.exp+' EXP' : 'Enter a valid amount'}</b>
        <button className="cut-btn btn-primary" disabled={!task || !draft.title.trim() || items.length >= 30}>
          <Plus size={15}/>{workout ? 'Add exercise' : 'Save quest'}
        </button>
      </div>
    </form>
    {workout && <div className="workout-line">
      <span>{items.length} exercises · {total} EXP {items.length < 1 && '· Add an exercise'}</span>
      <button className="cut-btn btn-primary" disabled={items.length < 1 || !name.trim()} onClick={async () => {
        if (await onSave({action:'template',template:{id:'workout-'+Date.now(),name,tasks:items}})) finished();
      }}>Save template</button>
    </div>}
  </section>;
}
