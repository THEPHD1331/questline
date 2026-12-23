import { buildTask, catalog, InvalidQuest, type Draft } from './data/catalog.ts';
import { dayNumber, rollover, type Dates, type History } from './stats.ts';
import type { Task } from './types.ts';

export type Workout = {id: string, name: string, tasks: Task[]};
export interface Progress {
  zone: string;
  history: History;
  dates: Dates;
  completedIds: string[];
  customTasks: Task[];
  templates: Workout[];
  logged: Task[];
}

export function recurring(state: Progress) {
  const changes = new Map(state.logged.map(t => [t.id,t]));
  return [...catalog.map(t => changes.get(t.id) ?? t), ...state.templates.flatMap(w => w.tasks), ...state.logged.filter(t => t.repeatOf)];
}

export function forDay<T extends Progress>(saved: T, today: number): T {
  const state = rollover(saved, recurring(saved), today);
  state.logged = state.logged.filter(t => state.completedIds.includes(t.id));
  return state;
}

export type Change =
  | {action:'session'}
  | {action:'add', task:Draft & {id:string}, replace?:string}
  | {action:'template', template:Workout}
  | {action:'append', templateId:string, id:string, quantity?:number, misc?:number}
  | {action:'repeat', id:string, index:number, quantity?:number, misc?:number}
  | {action:'workout', id:string}
  | {action:'complete', id:string, quantity?:number, misc?:number}
  | {action:'undo', id:string};

export function update<T extends Progress>(saved:T, change:Change, now:number): T {
  const state = forDay(saved, dayNumber(now, saved.zone));
  const tasks = [...recurring(state), ...state.customTasks];
  function complete(task:Task) {
    if (state.completedIds.includes(task.id)) return;
    state.completedIds.push(task.id);
    state.dates[task.id] = now;
  }
  switch (change.action) {
    case 'session': break;
    case 'add': {
      const {task,replace} = change;
      if (!task || typeof task.id !== 'string' || !/^custom-(physical|career)-\d{13}$/.test(task.id)
        || tasks.some(t => t.id === task.id)) throw new InvalidQuest();
      const remaining = state.customTasks.filter(t => t.id !== replace || t.category !== task.category || t.scoring || state.completedIds.includes(t.id));
      state.customTasks = [buildTask(task.id,task), ...remaining];
      break;
    }
    case 'template': {
      const w = change.template;
      if (!w || typeof w.id !== 'string' || !/^workout-\d{13}$/.test(w.id) || state.templates.some(t => t.id === w.id)
        || typeof w.name !== 'string' || !w.name.trim() || w.name.length > 80 ||
        !Array.isArray(w.tasks) || w.tasks.length < 1 || w.tasks.length > 30) throw new InvalidQuest();
      const items = w.tasks.map((t,i) => {
        if (t?.category !== 'physical') throw new InvalidQuest();
        return {...buildTask(w.id+'-'+i,t), templateId:w.id};
      });
      state.templates = [{id:w.id, name:w.name.trim(), tasks:items}, ...state.templates];
      break;
    }
    case 'repeat':
    case 'append': {
      const source = tasks.find(t => t.id === change.id);
      if (!source?.scoring || source.category !== 'physical' || source.repeatOf) throw new InvalidQuest();
      const draft = {...source, quantity:change.quantity ?? source.quantity, misc:change.misc ?? source.misc};
      if (change.action === 'append') {
        const w = state.templates.find(t => t.id === change.templateId);
        if (!w || w.tasks.length >= 30) throw new InvalidQuest();
        const item = {...buildTask(w.id+'-'+w.tasks.length,draft), templateId:w.id};
        state.templates = state.templates.map(t => t === w ? {...w,tasks:[...w.tasks,item]} : t);
      } else {
        if (!state.completedIds.includes(source.id)) throw new InvalidQuest();
        const index = state.logged.filter(t => t.repeatOf === source.id).length;
        if (change.index !== index) throw new InvalidQuest();
        const extra = {...buildTask('set-'+source.id+'-'+index,draft),repeatOf:source.id};
        state.logged.push(extra);
        complete(extra);
      }
      break;
    }
    case 'workout': {
      const workout = state.templates.find(t => t.id === change.id);
      if (!workout) throw new InvalidQuest();
      workout.tasks.forEach(complete);
      break;
    }
    case 'complete':
    case 'undo': {
      const task = tasks.find(t => t.id === change.id);
      if (!task || !task.scoring || task.repeatOf) throw new InvalidQuest();
      if (change.action === 'undo') {
        const latest = state.logged.findLast(t => t.repeatOf === task.id) ?? task;
        delete state.dates[latest.id];
        state.completedIds = state.completedIds.filter(id => id !== latest.id);
        state.logged = state.logged.filter(t => t.id !== latest.id);
      } else if (!state.completedIds.includes(task.id)) {
        if (task.id.startsWith('exercise-')) {
          state.logged = [...state.logged, buildTask(task.id, {
            ...task, quantity:change.quantity ?? task.quantity, misc:change.misc ?? task.misc,
          })];
        }
        complete(task);
      }
      break;
    }
    default: throw new InvalidQuest();
  }
  return state;
}

