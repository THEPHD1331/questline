import type { Category, Task } from '../types.ts';
import { problems } from './neetcode.ts';
import { java, database, type Tier } from './roadmaps.ts';

export const categories = {
  physical: ['Pushups', 'Running', 'Arms', 'Back', 'Chest', 'Legs', 'Shoulder', 'Misc'],
  career: ['DSA', 'LLD', 'HLD', 'Java', 'Database'],
};
export const roadmaps = { Java: java, Database: database };
export const difficultyPoints = { Easy: 2, Medium: 5, Hard: 8 };
export const tierPoints = { Java: [2,3,4,5,6,7,8], Database: [2,4,5,7,8] };
export const unit = (tag: string) => tag === 'Running' ? 'minutes' : 'reps';
export const rate = (tag: string) => tag === 'Legs' ? 3 : 2;

export interface Draft {
  category: Category;
  title: string;
  tag: string;
  description?: string;
  quantity?: number;
  misc?: number;
  tier?: number;
  level?: Task['level'];
}

export class InvalidQuest extends Error {}

// Construct from allowed fields only, including on the server. Never trust a submitted EXP value.
export function buildTask(id: string, draft: Draft): Task {
  if (!draft || !['physical','career'].includes(draft.category) ||
    !categories[draft.category].includes(draft.tag) || typeof draft.title !== 'string' ||
    !draft.title.trim() || draft.title.length > 120 ||
    (draft.description !== undefined && (typeof draft.description !== 'string' || draft.description.length > 500))) {
    throw new InvalidQuest();
  }
  const {category, tag, quantity, misc, tier, level} = draft;
  const base = {id, category, tag, title:draft.title.trim(), description:draft.description?.trim() ?? '', scoring:1};
  if (category === 'physical') {
    if (tag === 'Misc') {
      if (misc === undefined || ![2,4,5].includes(misc)) throw new InvalidQuest();
      return {...base, misc, exp:misc};
    }
    if (!quantity || !Number.isInteger(quantity) || quantity < 1 || quantity > (tag === 'Running' ? 1440 : 10000)) {
      throw new InvalidQuest();
    }
    return {...base, quantity, exp:quantity * rate(tag)};
  }
  if (tag === 'DSA') {
    if (typeof level !== 'string' || !Object.hasOwn(difficultyPoints, level)) throw new InvalidQuest();
    return {...base, level, exp:difficultyPoints[level]};
  }
  if (tag === 'Java' || tag === 'Database') {
    if (!tier || !Number.isInteger(tier) || tier < 1 || tier > tierPoints[tag].length) throw new InvalidQuest();
    return {...base, tier, exp:tierPoints[tag][tier-1]};
  }
  return {...base, exp:tag === 'HLD' ? 10 : 5};
}

const exercises: [string,string,number][] = [
  ['Pushups','Pushups',10], ['Running','Running',15],
  ['Arms','Biceps curls',12], ['Arms','Triceps extensions',10],
  ['Back','Rows',12], ['Back','Pull-ups',5],
  ['Chest','Chest press',10], ['Chest','Chest fly',12],
  ['Legs','Squats',15], ['Legs','Lunges',10], ['Legs','Calf raises',15],
  ['Shoulder','Shoulder press',10], ['Shoulder','Lateral raises',12],
  ['Misc','Stretching',2],
];
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function roadmap(tag: 'Java'|'Database', tiers: Tier[]) {
  return tiers.flatMap(([,groups],i) => Object.entries(groups).flatMap(([group,topics]) =>
    topics.map(title => ({
      ...buildTask(slug([tag,group,title].join('-')), {category:'career', tag, tier:i+1, title}),
      group,
    }))));
}

const design = {
  LLD: ['SOLID principles', 'Composition vs inheritance', 'Factory and strategy patterns', 'Design a parking lot', 'Design a vending machine', 'Design a library lending system'],
  HLD: ['Load balancing', 'Cache invalidation', 'Replication and sharding', 'Design a URL shortener', 'Design a distributed rate limiter', 'Design a chat service'],
};

export const catalog: Task[] = [
  ...exercises.map(([tag,title,n]) => buildTask('exercise-'+slug(title), {
    category:'physical', tag, title, quantity:n, misc:n,
  })),
  ...problems.map(([group,title,level,slug]) => ({
    ...buildTask('lc-'+slug, {category:'career', tag:'DSA', title, level}),
    group, link:'https://leetcode.com/problems/'+slug+'/',
  })),
  ...Object.entries(design).flatMap(([tag,titles]) => titles.map(title =>
    buildTask(slug(tag+'-'+title), {category:'career',tag,title}))),
  ...roadmap('Java',java),
  ...roadmap('Database',database),
];


export function preview(draft:Draft) {
  try { return buildTask('preview', {...draft,title:draft.title.trim() || draft.tag}); }
  catch { return null; }
}
