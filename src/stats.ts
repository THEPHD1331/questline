import { retired } from './data/retired.ts';
import type { Category, Task } from './types.ts';

export type Dates = Record<string, number>;
export const paths = ['physical', 'career'] as const;

type Totals = Record<Category, {count: number, exp: number}>;
export type History = Record<string, Totals>;

export function summarize(tasks: Task[], completedIds: string[], history: History = {}): Totals {
  const ids = new Set(completedIds);
  const totals = {
    physical: { count: 0, exp: 0 },
    career: { count: 0, exp: 0 }
  };
  for (const task of tasks) {
    if (!ids.has(task.id)) continue;
    totals[task.category].count++;
    totals[task.category].exp += task.exp;
  }
  for (const row of Object.values(history)) {
    for (const path of paths) {
      totals[path].count += row[path].count;
      totals[path].exp += row[path].exp;
    }
  }
  return totals;
}

const calendars = new Map<string, Intl.DateTimeFormat>();

export function dayNumber(time: number, zone?: string) {
  if (zone) {
    let calendar = calendars.get(zone);
    if (!calendar) {
      calendar = new Intl.DateTimeFormat('en-US', {timeZone: zone, year:'numeric', month:'numeric', day:'numeric'});
      calendars.set(zone, calendar);
    }
    const parts = Object.fromEntries(calendar.formatToParts(time).map(p => [p.type, p.value]));
    return Date.UTC(+parts.year, +parts.month - 1, +parts.day) / 86400000;
  }
  const date = new Date(time);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

// Archive only recurring quests. Undated legacy completions keep their EXP.
export function rollover<T extends {completedIds:string[], dates:Dates, history:History, zone:string}>(
  state: T, suggested: Task[], today: number
): T {
  const dates = {...state.dates};
  const history = {...state.history};
  const completedIds = state.completedIds.filter(id => {
    const legacy = Object.hasOwn(retired, id) ? retired[id] : undefined;
    const task = legacy ?? suggested.find(t => t.id === id);
    if (!task) return true;
    const day = Number.isFinite(dates[id]) ? dayNumber(dates[id], state.zone) : 'undated';
    if (!legacy && day !== 'undated' && day >= today) return true;
    const row = history[day] ?? {physical:{count:0,exp:0}, career:{count:0,exp:0}};
    const {category, exp} = task;
    history[day] = {...row, [category]: {count:row[category].count+1, exp:row[category].exp+exp}};
    delete dates[id];
    return false;
  });
  return {...state, completedIds, dates, history};
}

export function activity(tasks: Task[], dates: Dates, today: number, history: History = {}, zone?: string) {
  const days = new Map<number, {physical: number, career: number, exp: number}>();
  for (const [day, row] of Object.entries(history)) {
    if (day !== 'undated') days.set(Number(day), {
      physical: row.physical.count, career: row.career.count, exp: row.physical.exp + row.career.exp
    });
  }
  for (const task of tasks) {
    if (!Number.isFinite(dates[task.id])) continue;
    const day = dayNumber(dates[task.id], zone);
    const row = days.get(day) ?? {physical: 0, career: 0, exp: 0};
    row[task.category]++;
    row.exp += task.exp;
    days.set(day, row);
  }
  function streak(path?: Category) {
    const active = (day:number) => path ? days.get(day)?.[path] : days.has(day);
    let day = active(today) ? today : today - 1;
    let count = 0;
    while (active(day--)) count++;
    return count;
  }
  return {days, streak};
}
