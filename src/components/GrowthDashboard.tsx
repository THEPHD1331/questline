import { summarize, type History } from '../stats';
import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type { Category, Difficulty, Task } from '../types';
import { getLevelInfo } from '../data/seed';

interface GrowthDashboardProps {
  history: History;
  zone: string;
  category: Category;
  allTasks: Task[];
  completedIds: string[];
  onBack: () => void;
  onCompleteTask: (task: Task) => void;
  onUndoTask: (taskId: string) => void;
  onAddCustomTask: (task: Task) => Promise<boolean>;
  onTriggerMotivation: () => void;
}

const difficultyClass: Record<Difficulty, string> = {
  'C-RANK': 'badge-c',
  'B-RANK': 'badge-b',
  'A-RANK': 'badge-a',
  'S-RANK': 'badge-s',
};

export const GrowthDashboard: React.FC<GrowthDashboardProps> = ({
  category, history, zone,
  allTasks,
  completedIds,
  onBack,
  onCompleteTask,
  onUndoTask,
  onAddCustomTask,
  onTriggerMotivation,
}) => {
  const [tab, setTab] = useState<'suggested' | 'completed' | 'add'>('suggested');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tag, setTag] = useState(category === 'physical' ? 'Workout' : 'Backend');
  const [difficulty, setDifficulty] = useState<Difficulty>('B-RANK');
  const [exp, setExp] = useState(120);
  const [estimatedTime, setEstimatedTime] = useState('30 min');

  const completedSet = new Set(completedIds);
  const totals = summarize(allTasks, completedIds, history);
  const overallExp = totals.physical.exp + totals.career.exp;
  const levelInfo = getLevelInfo(overallExp);

  const pathTasks = allTasks.filter((t) => t.category === category);
  const completedTasks = pathTasks.filter((t) => completedSet.has(t.id));
  const suggestedTasks = pathTasks.filter((t) => !completedSet.has(t.id));
  const pathExp = totals[category].exp;
  const [topic, setTopic] = useState('All');
  const [rank, setRank] = useState('All');
  const topics = [...new Set(pathTasks.map(t => t.tag))].sort();
  const list = tab === 'suggested' ? suggestedTasks : completedTasks;
  const visible = list.filter(t => (topic === 'All' || t.tag === topic) && (rank === 'All' || t.difficulty === rank));

  const isPhysical = category === 'physical';
  const accent = isPhysical ? '#00e676' : '#38bdf8';

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newTask: Task = {
      id: `custom-${category}-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || 'Custom forged quest. Complete it with zero excuses.',
      category,
      tag: tag.trim() || (isPhysical ? 'Workout' : 'Engineering'),
      difficulty,
      exp: Math.max(10, Number(exp) || 100),
      estimatedTime: estimatedTime.trim() || '30 min',
    };
    if (!await onAddCustomTask(newTask)) return;
    setTopic('All'); setRank('All');
    setTitle('');
    setDescription('');
    setTab('suggested');
  };

  return (
    <div className="container animate-slash">
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button onClick={onBack} className="cut-btn btn-ghost" style={{ padding: '10px 14px' }}>
            <ArrowLeft size={16} /> PATHS
          </button>
          <div>
            <div className="font-display" style={{ fontSize: '0.72rem', letterSpacing: '0.18em', color: accent }}>
              {isPhysical ? 'BODY FORGE // WORKOUTS' : 'CAREER FORGE // ENGINEERING'}
            </div>
            <h1 className="font-display" style={{ fontSize: '1.9rem', lineHeight: 1.05 }}>
              {isPhysical ? 'PHYSICAL GROWTH' : 'CAREER GROWTH'}
            </h1>
          </div>
        </div>

        <button onClick={onTriggerMotivation} className="cut-btn btn-ghost">
          <Flame size={15} /> MOTIVATION
        </button>
      </header>

      {/* Stats Grid */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '16px',
          marginBottom: '26px',
        }}
      >
        <div className="cut-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={14} color={accent} /> ALL-TIME COMPLETIONS
          </div>
          <div className="font-mono" style={{ fontSize: '1.7rem', fontWeight: 700, color: '#ecfeff' }}>
            {totals[category].count}
          </div>
        </div>

        <div className="cut-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Zap size={14} color="#00e676" /> ALL-TIME PATH EXP
          </div>
          <div className="font-mono" style={{ fontSize: '1.7rem', fontWeight: 700, color: '#00e676' }}>
            {pathExp}
          </div>
        </div>

        <div className="cut-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Target size={14} color="#38bdf8" /> SUGGESTED LEFT
          </div>
          <div className="font-mono" style={{ fontSize: '1.7rem', fontWeight: 700, color: '#38bdf8' }}>
            {suggestedTasks.length}
          </div>
        </div>

        <div className="cut-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={14} color={levelInfo.rank.accent} /> OVERALL RANK
          </div>
          <div className="font-display" style={{ fontSize: '1.35rem', fontWeight: 700, color: levelInfo.rank.accent }}>
            LV.{levelInfo.level} {levelInfo.rank.name.toUpperCase()}
          </div>
          <div className="xp-bar-track" style={{ marginTop: '8px', height: '6px' }}>
            <div className="xp-bar-fill" style={{ width: `${levelInfo.progressPercent}%` }} />
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '22px' }}>
        <button
          onClick={() => setTab('suggested')}
          className={`cut-btn ${tab === 'suggested' ? 'btn-primary' : 'btn-ghost'}`}
        >
          SUGGESTED ({suggestedTasks.length})
        </button>
        <button
          onClick={() => setTab('completed')}
          className={`cut-btn ${tab === 'completed' ? 'btn-primary' : 'btn-ghost'}`}
        >
          COMPLETED ({completedTasks.length})
        </button>
        <button
          onClick={() => setTab('add')}
          className={`cut-btn ${tab === 'add' ? 'btn-primary' : 'btn-ghost'}`}
        >
          <Plus size={15} /> NEW QUEST
        </button>
      </div>

      {tab !== 'add' && <>
        <div className="quest-filters">
          <label>Category<select className="sharp-input" value={topic} onChange={e => setTopic(e.target.value)}>
            <option value="All">All categories</option>
            {topics.map(t => <option key={t}>{t}</option>)}
          </select></label>
          <label>Rank<select className="sharp-input" value={rank} onChange={e => setRank(e.target.value)}>
            <option value="All">All ranks</option>
            {Object.keys(difficultyClass).map(r => <option key={r}>{r}</option>)}
          </select></label>
          <p>Suggested quests reset at midnight ({zone}). Custom quests stay completed.</p>
        </div>
        {!visible.length && list.length > 0 && <button className="cut-btn btn-ghost"
          onClick={() => {setTopic('All'); setRank('All');}}>No matches · Clear filters</button>}
      </>}
      {tab === 'add' ? (
        <form onSubmit={handleCreate} className="cut-card" style={{ padding: '26px', maxWidth: '640px', display: 'grid', gap: '16px' }}>
          <h2 className="font-display" style={{ fontSize: '1.3rem', color: '#a7f3d0' }}>
            FORGE A CUSTOM {isPhysical ? 'WORKOUT' : 'CAREER'} QUEST
          </h2>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              QUEST TITLE *
            </label>
            <input
              className="sharp-input"
              placeholder={isPhysical ? 'e.g. 200 Jump Rope Double-Unders' : 'e.g. Build Circuit Breaker with Resilience4j'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              DESCRIPTION
            </label>
            <textarea
              className="sharp-input"
              rows={3}
              placeholder="Define your win condition..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                TAG
              </label>
              <datalist id="topics">{topics.map(t => <option value={t} key={t}/>)}</datalist>
              <input list="topics" className="sharp-input" value={tag} onChange={(e) => setTag(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                RANK
              </label>
              <select
                className="sharp-input"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                <option value="C-RANK">C-RANK</option>
                <option value="B-RANK">B-RANK</option>
                <option value="A-RANK">A-RANK</option>
                <option value="S-RANK">S-RANK</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                EXP REWARD
              </label>
              <input
                className="sharp-input"
                type="number"
                min={10}
                max={1000}
                value={exp}
                onChange={(e) => setExp(Number(e.target.value))}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                EST. TIME
              </label>
              <input className="sharp-input" value={estimatedTime} onChange={(e) => setEstimatedTime(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="cut-btn btn-primary" style={{ justifySelf: 'start', marginTop: '6px' }}>
            <Plus size={16} /> ADD TO QUESTLINE
          </button>
        </form>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(310px, 100%), 1fr))',
            gap: '18px',
          }}
        >
          {visible.map((task) => {
            const isDone = completedSet.has(task.id);
            return (
              <article
                key={task.id}
                className="cut-card"
                style={{
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '16px',
                  opacity: isDone ? 0.9 : 1,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px' }}>
                    <span className={`badge ${difficultyClass[task.difficulty]}`}>{task.difficulty}</span>
                    <span className="font-mono" style={{ color: '#00e676', fontWeight: 700, fontSize: '0.92rem' }}>
                      +{task.exp} EXP
                    </span>
                  </div>
                  <h3 className="font-display" style={{ fontSize: '1.22rem', color: '#ecfeff', marginBottom: '8px' }}>
                    {task.title}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                    {task.description}
                  </p>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.78rem',
                      color: 'var(--text-muted)',
                      marginBottom: '12px',
                    }}
                  >
                    <span style={{ color: '#2dd4bf' }}>#{task.tag}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> {task.estimatedTime}
                    </span>
                  </div>

                  {isDone ? (
                    <button
                      onClick={() => onUndoTask(task.id)}
                      className="cut-btn btn-ghost"
                      style={{ width: '100%', fontSize: '0.78rem' }}
                    >
                      <RotateCcw size={14} /> COMPLETED — UNDO
                    </button>
                  ) : (
                    <button
                      onClick={() => onCompleteTask(task)}
                      className="cut-btn btn-primary"
                      style={{ width: '100%', fontSize: '0.84rem', padding: '10px 16px' }}
                    >
                      <CheckCircle2 size={16} /> COMPLETE QUEST
                    </button>
                  )}
                </div>
              </article>
            );
          })}

          {tab === 'suggested' && suggestedTasks.length === 0 && (
            <div className="cut-card" style={{ padding: '36px', gridColumn: '1 / -1', textAlign: 'center' }}>
              <h3 className="font-display text-gradient" style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
                ALL QUESTS CONQUERED
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                No enemies left standing. Forge a new custom quest to keep leveling up.
              </p>
              <button onClick={() => setTab('add')} className="cut-btn btn-primary">
                <Plus size={16} /> NEW QUEST
              </button>
            </div>
          )}

          {tab === 'completed' && completedTasks.length === 0 && (
            <div className="cut-card" style={{ padding: '36px', gridColumn: '1 / -1', textAlign: 'center' }}>
              <h3 className="font-display" style={{ fontSize: '1.3rem', color: '#94a3b8', marginBottom: '8px' }}>
                NO QUESTS COMPLETED YET
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Pick a suggested quest and earn your first EXP.
              </p>
              <button onClick={() => setTab('suggested')} className="cut-btn btn-ghost">
                VIEW SUGGESTED
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
