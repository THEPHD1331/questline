import { StatsDashboard, Milestones } from './StatsDashboard';
import { activity, summarize, type History, type Dates } from '../stats';
import React, { useState } from 'react';
import { ArrowRight, Code2, Dumbbell, Flame, LogOut, UserRound, Trophy, ChevronDown, ChevronUp } from 'lucide-react';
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
  const streak = activity(tasks, dates, today, history, zone).streak();
  const totalExp = totals.physical.exp + totals.career.exp;
  const levelInfo = getLevelInfo(totalExp);

  const getPathStats = (cat: Category) => {
    const pathTasks = tasks.filter((t) => t.category === cat);
    const done = pathTasks.filter((t) => completedSet.has(t.id));
    const exp = totals[cat].exp;
    return { total: pathTasks.length, done: done.length, exp };
  };

  const physical = getPathStats('physical');
  const career = getPathStats('career');

  return (
    <div className="container animate-slash">
      {/* Top HUD Bar */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '28px',
        }}
      >
        <div style={{overflowWrap: "anywhere", minWidth: 0}}>
          <div className="font-display" style={{ fontSize: '0.72rem', letterSpacing: '0.2em', color: '#2dd4bf' }}>
            QUESTLINE
          </div>
          <h1 className="font-display text-gradient" style={{ fontSize: '2rem', lineHeight: 1.05 }}>
            {username}
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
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

      {/* Player Status Panel */}
      <section className="cut-card" style={{ padding: '24px 28px', marginBottom: '32px' }}>
        <h2 className="font-display stats-title">STATS DASHBOARD</h2>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '18px',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              className="font-display"
              style={{
                width: '64px',
                height: '64px',
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(135deg, rgba(0,230,118,0.2), rgba(6,182,212,0.25))',
                border: `2px solid ${levelInfo.rank.accent}`,
                fontSize: '1.5rem',
                fontWeight: 700,
                color: '#ecfeff',
                clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
              }}
            >
              {levelInfo.level}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span className="font-display" style={{ fontSize: '1.4rem', fontWeight: 700, color: levelInfo.rank.accent }}>
                  {levelInfo.rank.name.toUpperCase()}
                </span>
                <span className="badge badge-b">LV. {levelInfo.level}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Title: <strong style={{ color: '#ecfeff' }}>{levelInfo.rank.title}</strong>
              </div>
            </div>
          </div>

          <div className="stat">
            Total tasks completed
            <strong className="font-mono">{totals.physical.count + totals.career.count}</strong>
          </div>
          <div className="stat">
            Total points
            <div className="font-mono" style={{ fontSize: '1.45rem', fontWeight: 700, color: '#00e676' }}>
              {levelInfo.totalExp} EXP
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {levelInfo.isMaxLevel
                ? 'MAX LEVEL REACHED'
                : `${levelInfo.expIntoLevel} / ${levelInfo.expForNext} to Lv. ${levelInfo.level + 1}`}
            </div>
          </div>
        </div>

        <div className="xp-bar-track">
          <div className="xp-bar-fill" style={{ width: `${levelInfo.progressPercent}%` }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {uid ? 'Username and totals visible to members' : 'Local demo · Sign up to share stats'}
          </span>
          <button
            onClick={() => setShowLadder((v) => !v)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#2dd4bf',
              fontFamily: 'var(--font-display)',
              fontSize: '0.78rem',
              letterSpacing: '0.08em',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Trophy size={13} /> RANK LADDER {showLadder ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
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



      {/* Two Main Path Cards */}
      <div style={{ marginBottom: '14px' }}>
        <h2 className="font-display" style={{ fontSize: '1.15rem', letterSpacing: '0.12em', color: '#a7f3d0' }}>
          CHOOSE YOUR BATTLEFIELD
        </h2>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px',
        }}
      >
        {/* Physical Growth Card */}
        <button
          onClick={() => onSelectCategory('physical')}
          className="cut-card"
          style={{
            textAlign: 'left',
            padding: '32px',
            cursor: 'pointer',
            background:
              'linear-gradient(145deg, rgba(0, 230, 118, 0.12) 0%, rgba(7, 17, 22, 0.96) 55%, rgba(6, 182, 212, 0.08) 100%)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(0, 230, 118, 0.16)',
                border: '1px solid #00e676',
                clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
              }}
            >
              <Dumbbell size={28} color="#00e676" />
            </div>
            <span className="badge badge-a">BODY FORGE</span>
          </div>

          <h3 className="font-display" style={{ fontSize: '1.8rem', color: '#ecfeff', marginBottom: '8px' }}>
            PHYSICAL GROWTH
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '22px' }}>
            Train arms, legs, chest, back and shoulders, or choose cardio and core workouts.
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '16px',
              borderTop: '1px solid rgba(0, 230, 118, 0.2)',
            }}
          >
            <div>
              <div className="font-mono" style={{ color: '#00e676', fontWeight: 700, fontSize: '1.05rem' }}>
                {physical.exp} EXP
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {totals.physical.count} all time · {physical.total - physical.done} available
              </div>
            </div>
            <span
              className="font-display"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#00e676', fontWeight: 700 }}
            >
              ENTER <ArrowRight size={18} />
            </span>
          </div>
        </button>

        {/* Career Growth Card */}
        <button
          onClick={() => onSelectCategory('career')}
          className="cut-card"
          style={{
            textAlign: 'left',
            padding: '32px',
            cursor: 'pointer',
            background:
              'linear-gradient(145deg, rgba(6, 182, 212, 0.14) 0%, rgba(7, 17, 22, 0.96) 55%, rgba(0, 230, 118, 0.08) 100%)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(6, 182, 212, 0.18)',
                border: '1px solid #38bdf8',
                clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
              }}
            >
              <Code2 size={28} color="#38bdf8" />
            </div>
            <span className="badge badge-c">ENGINEERING</span>
          </div>

          <h3 className="font-display" style={{ fontSize: '1.8rem', color: '#ecfeff', marginBottom: '8px' }}>
            CAREER GROWTH
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '22px' }}>
            Practice DSA, LLD, HLD, Java, databases, frontend and backend development.
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '16px',
              borderTop: '1px solid rgba(56, 189, 248, 0.2)',
            }}
          >
            <div>
              <div className="font-mono" style={{ color: '#38bdf8', fontWeight: 700, fontSize: '1.05rem' }}>
                {career.exp} EXP
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {totals.career.count} all time · {career.total - career.done} available
              </div>
            </div>
            <span
              className="font-display"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#38bdf8', fontWeight: 700 }}
            >
              ENTER <ArrowRight size={18} />
            </span>
          </div>
        </button>
      </div>
      </>}
    </div>
  );
};
