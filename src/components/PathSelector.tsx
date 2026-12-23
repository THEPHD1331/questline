import { StatsDashboard, Milestones } from './StatsDashboard';
import { activity, summarize, type History, type Dates } from '../stats';
import React, { useState } from 'react';
import { ArrowRight, Zap, Code2, Dumbbell, Flame, LogOut, UserRound, Trophy, ChevronDown, ChevronUp } from 'lucide-react';
import type { Category, Task } from '../types';
import { getLevelInfo, RANK_TIERS } from '../data/seed';

import { Leaderboard } from './Leaderboard';

interface PathSelectorProps {
  today: number;
  dates: Dates;
  history: History;
  zone: string;
  uid?: string;
  username: string;
  userEmail: string;
  tasks: Task[];
  completedIds: string[];
  onSelectCategory: (category: Category) => void;
  onTriggerMotivation: () => void;
  onLogout: () => void;
}

export const PathSelector: React.FC<PathSelectorProps> = ({
  today, dates, history, zone,
  username,
  userEmail,
  uid,
  tasks,
  completedIds,
  onSelectCategory,
  onTriggerMotivation,
  onLogout,
}) => {
  const [view, setView] = useState<'home' | 'profile' | 'leaderboard'>('home');
  const [showLadder, setShowLadder] = useState(false);

  const completedSet = new Set(completedIds);
  const totals = summarize(tasks, completedIds, history);
  const daily = activity(tasks, dates, today, history, zone);
  const streak = daily.streak();
  const progress = daily.days.get(today);
  const totalExp = totals.physical.exp + totals.career.exp;
  const levelInfo = getLevelInfo(totalExp);

  const getPathStats = (cat: Category) => {
    const pathTasks = tasks.filter((t) => t.category === cat && !t.repeatOf);
    const done = pathTasks.filter((t) => completedSet.has(t.id));
    const exp = totals[cat].exp;
    return { total: pathTasks.length, done: done.length, exp };
  };

  const physical = getPathStats('physical');
  const career = getPathStats('career');

  return (
    <div className="container">
      <header className="site-header">
        <button className="wordmark" onClick={() => setView('home')} aria-label="Questline home">
          <img src="/questline.svg" width="48" height="48" alt=""/>
          <span>QUEST<em>LINE</em></span>
        </button>
        <div className="site-actions">
          <button onClick={onTriggerMotivation} className="cut-btn btn-ghost">
            <Flame size={15} /> MOTIVATION
          </button>
          <button className="cut-btn btn-ghost" aria-pressed={view === 'home'} onClick={() => setView('home')}>HOME</button>
          <button className="cut-btn btn-ghost" aria-pressed={view === 'profile'} onClick={() => setView('profile')}>
            <UserRound size={15} /> PROFILE
          </button>
          <button className="cut-btn btn-ghost" aria-pressed={view === 'leaderboard'} onClick={() => setView('leaderboard')}>
            <Trophy size={15} /> LEADERBOARD
          </button>
          <button className="cut-btn streak-btn" title="Consecutive days with any task · View profile" onClick={() => setView('profile')}>
            <Flame size={19} fill="currentColor" /> {streak} DAY{streak === 1 ? '' : 'S'}
          </button>
          <button onClick={onLogout} className="cut-btn btn-ghost" style={{ color: '#94a3b8' }}>
            <LogOut size={15} /> LOGOUT
          </button>
        </div>
      </header>

      {view === 'profile' && <StatsDashboard username={username} totals={totals}
        personal={{today, email:userEmail, tasks, dates, history, zone}} />}
      {view === 'leaderboard' && <Leaderboard uid={uid} />}
      {view === 'home' && <>

      <section className="quest-hero">
        <div className="hero-copy">
          <div className="hero-eyebrow">DAILY QUESTS · LEVEL {levelInfo.level}</div>
          <h1>Welcome, <span>{username}</span></h1>
          <p>Questline turns workouts and coding practice into daily quests. Earn EXP, build streaks and climb the ranks with every session.</p>
          <div className="hero-today">
            <strong><Zap size={16} fill="currentColor"/> {progress?.exp ?? 0} EXP today</strong>
            <span>{(progress?.physical ?? 0)+(progress?.career ?? 0)} completed</span>
          </div>
        </div>
      </section>
      <section className="level-panel">
        <div className="level-strip">
          <div className="rank-label">
            <span className="level-number">{levelInfo.level}</span>
            <div><strong style={{color:levelInfo.rank.accent}}>{levelInfo.rank.name}</strong>
              <small>{levelInfo.rank.title}</small></div>
          </div>
          <div className="level-meter">
            <div><strong>{totalExp.toLocaleString()} EXP</strong>
              <small>{levelInfo.isMaxLevel ? 'Max level' : (levelInfo.expForNext-levelInfo.expIntoLevel)+' EXP to Lv. '+(levelInfo.level+1)}</small>
            </div>
            <div className="xp-bar-track"><div className="xp-bar-fill" style={{width:levelInfo.progressPercent+'%'}}/></div>
          </div>
          <div className="level-count"><strong>{totals.physical.count+totals.career.count}</strong><small>All-time completions</small></div>
          <button className="cut-btn btn-ghost" aria-expanded={showLadder} onClick={() => setShowLadder(v => !v)}>
            <Trophy size={15}/> Rank ladder {showLadder ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}
          </button>
        </div>
        {showLadder && (
          <div
            style={{
              marginTop: '16px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border-sharp)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '10px',
            }}
          >
            {RANK_TIERS.map((tier) => {
              const isCurrent = levelInfo.rank.name === tier.name;
              return (
                <div
                  key={tier.name}
                  style={{
                    padding: '10px 12px',
                    background: isCurrent ? 'rgba(0, 230, 118, 0.12)' : 'rgba(4, 9, 12, 0.65)',
                    border: `1px solid ${isCurrent ? '#00e676' : 'rgba(45, 212, 191, 0.16)'}`,
                  }}
                >
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: tier.accent }}>
                    {tier.minLevel === tier.maxLevel ? `LV. ${tier.minLevel}` : `LV. ${tier.minLevel}–${tier.maxLevel}`}
                  </div>
                  <div className="font-display" style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: '2px' }}>
                    {tier.name}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {showLadder && <Milestones level={levelInfo.level} />}
      </section>



      <div className="path-heading">
        <h2 className="font-display">CHOOSE YOUR BATTLEFIELD</h2>
        <small>{uid ? 'Username and totals visible to members' : 'Local demo · Sign up to share stats'}</small>
      </div>
      <div className="path-grid">
        {(['physical','career'] as const).map(path => {
          const body = path === 'physical';
          const stats = body ? physical : career;
          const Icon = body ? Dumbbell : Code2;
          return <button key={path} className={'path-card '+path} onClick={() => onSelectCategory(path)}>
            <span className="path-copy">
              <span className="card-icon" aria-hidden="true"><Icon size={28}/></span>
              <strong>{body ? 'Physical Growth' : 'Career Growth'}</strong>
              <span>{body ? 'Log reps, runs and saved workouts.' : 'Practice DSA, design, Java and databases.'}</span>
              <b>{stats.exp.toLocaleString()} EXP · {stats.total-stats.done} available <ArrowRight size={17}/></b>
            </span>
          </button>;
        })}
      </div>
      </>}
    </div>
  );
};
