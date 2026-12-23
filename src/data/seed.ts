import type { MotivationPopupData, RankTier } from '../types.ts';

export const DEMO_EMAIL = 'demo@mail.com';
export const DEMO_PASSWORD = 'Admin@123';

export const RANK_TIERS: RankTier[] = [
  { name: 'Apprentice', minLevel: 1, maxLevel: 5, title: 'Wandering Blade', accent: '#38bdf8' },
  { name: 'Builder', minLevel: 6, maxLevel: 15, title: 'Iron Discipline', accent: '#22d3ee' },
  { name: 'Practitioner', minLevel: 16, maxLevel: 30, title: 'Steel Resolve', accent: '#2dd4bf' },
  { name: 'Artisan', minLevel: 31, maxLevel: 50, title: 'Three-Sword Flow', accent: '#10b981' },
  { name: 'Master', minLevel: 51, maxLevel: 75, title: 'Demon Aura', accent: '#00ff9d' },
  { name: 'Virtuoso', minLevel: 76, maxLevel: 99, title: 'Storm Breaker', accent: '#00f0ff' },
  { name: 'Paragon', minLevel: 100, maxLevel: 100, title: 'King of Hell', accent: '#a7f3d0' },
];

// Each level requires 150 EXP so progress feels snappy, rewarding, and competitive.
// Level 100 cap at 14,850 EXP.
export const EXP_PER_LEVEL = 150;
export const MAX_LEVEL = 100;

export function getLevelInfo(totalExp: number) {
  const safeExp = Math.max(0, totalExp);
  const rawLevel = Math.floor(safeExp / EXP_PER_LEVEL) + 1;
  const level = Math.min(MAX_LEVEL, rawLevel);
  const expIntoLevel = level === MAX_LEVEL ? EXP_PER_LEVEL : safeExp % EXP_PER_LEVEL;
  const expForNext = EXP_PER_LEVEL;
  const progressPercent = level === MAX_LEVEL ? 100 : Math.round((expIntoLevel / expForNext) * 100);
  const rank =
    RANK_TIERS.find((tier) => level >= tier.minLevel && level <= tier.maxLevel) ?? RANK_TIERS[0];

  return {
    level,
    rank,
    expIntoLevel,
    expForNext,
    progressPercent,
    totalExp: safeExp,
    isMaxLevel: level === MAX_LEVEL,
  };
}

export const ZORO_QUOTES: Omit<MotivationPopupData, 'id' | 'type'>[] = [
  {
    title: 'NOTHING HAPPENED',
    quote: 'When the world shoves you around, you just gotta stand up and shove back.',
    subtext: 'Discipline beats motivation every single morning.',
  },
  {
    title: 'THREE-SWORD FOCUS',
    quote: 'If you can’t even protect your own goals, then what are you training for?',
    subtext: 'Lock in. Finish the next quest without excuses.',
  },
  {
    title: 'ONLY THE STRONG',
    quote: 'A scar on the back is a swordsman’s shame. Never retreat from a hard day.',
    subtext: 'Complete one S-Rank task today and pull ahead.',
  },
  {
    title: 'RELENTLESS GRIND',
    quote: 'I don’t care what the society says. I’ve never regretted doing anything.',
    subtext: 'Every rep and every system design note compounds.',
  },
  {
    title: 'UNBREAKABLE WILL',
    quote: 'If I die here, then I’m a man that could only make it this far.',
    subtext: 'Push past the comfort zone. Level up.',
  },
  {
    title: 'SHARPEN THE BLADE',
    quote: 'Before you worry about the grand line, master the strike in front of you.',
    subtext: 'Small daily EXP builds Paragon rank.',
  },
];

export function getRandomQuote() {
  return ZORO_QUOTES[Math.floor(Math.random() * ZORO_QUOTES.length)];
}
