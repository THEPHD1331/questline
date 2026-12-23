export type Category = 'physical' | 'career';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: Category;
  tag: string;
  group?: string;
  tier?: number;
  link?: string;
  level?: 'Easy' | 'Medium' | 'Hard';
  quantity?: number;
  misc?: number;
  templateId?: string;
  repeatOf?: string;
  scoring?: number;
  exp: number;
}

export interface RankTier {
  name: string;
  minLevel: number;
  maxLevel: number;
  title: string;
  accent: string;
}

export interface MotivationPopupData {
  id: number;
  title: string;
  quote: string;
  subtext: string;
  type: 'motivation' | 'complete' | 'levelup' | 'login';
  expGained?: number;
  newLevel?: number;
  newRank?: string;
}

export interface AppState {
  isAuthenticated: boolean;
  userEmail: string;
  completedIds: string[];
  customTasks: Task[];
  streakDays: number;
  lastActiveDate: string;
}
