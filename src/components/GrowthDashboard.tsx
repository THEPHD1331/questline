import { summarize, type History } from '../stats';
import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Layers,
  Flame,
  Plus,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type { Category, Task } from '../types';
import { getLevelInfo } from '../data/seed';

import { QuestEditor, type Save } from './QuestEditor';
import { QuestCard } from './QuestCard';
import { QuestLibrary } from './QuestLibrary';
import type { Workout } from '../progress';

interface GrowthDashboardProps {
  history: History;
  zone: string;
  category: Category;
  allTasks: Task[];
  completedIds: string[];
  onBack: () => void;
  onCompleteTask: (task: Task) => void;
  onUndoTask: (taskId: string) => void;
  templates: Workout[];
  onSave: Save;
  onTriggerMotivation: () => void;
}

export const GrowthDashboard: React.FC<GrowthDashboardProps> = ({
  category, history, zone, allTasks, completedIds, onBack, onCompleteTask, onUndoTask,
  onSave, templates, onTriggerMotivation,
}) => {
  const [tab, setTab] = useState<'daily'|'completed'|'mine'|'add'|'workouts'|'create'>('daily');
  const [legacy,setLegacy] = useState<Task>();
  const completedSet = new Set(completedIds);
  const totals = summarize(allTasks, completedIds, history);
  const levelInfo = getLevelInfo(totals.physical.exp + totals.career.exp);
  const pathTasks = allTasks.filter(t => t.category === category && !t.repeatOf);
  const completedTasks = pathTasks.filter(t => completedSet.has(t.id));
  const mine = pathTasks.filter(t => t.id.startsWith('custom-') && (category === 'physical' || !completedSet.has(t.id)));
  const daily = pathTasks.filter(t => !t.id.startsWith('custom-') && !t.templateId);
  const pathExp = totals[category].exp;
  const isPhysical = category === 'physical';
  const accent = isPhysical ? '#00e676' : '#38bdf8';
  const actions = {complete:onCompleteTask, undo:onUndoTask, templates, save:onSave, extras:allTasks.filter(t => t.repeatOf)};
  return (
    <div className="container animate-slash growth">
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
      <section className="growth-stats">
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
            <Target size={14} color="#38bdf8" /> DAILY QUESTS LEFT
          </div>
          <div className="font-mono" style={{ fontSize: '1.7rem', fontWeight: 700, color: '#38bdf8' }}>
            {daily.filter(t => !completedSet.has(t.id)).length}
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

      <section className="quests">
        <nav className="quick-picks" aria-label="Quest views">
          <button className="cut-btn btn-ghost" aria-pressed={tab==='daily'} onClick={() => setTab('daily')}>Daily quests</button>
          <button className="cut-btn btn-ghost" aria-pressed={tab==='mine'} onClick={() => setTab('mine')}>My quests ({mine.length})</button>
          {isPhysical && <button className="cut-btn btn-ghost" aria-pressed={tab==='workouts'||tab==='create'} onClick={() => setTab('workouts')}><Layers size={16}/> Templates</button>}
          <button className="cut-btn btn-ghost" aria-pressed={tab==='completed'} onClick={() => setTab('completed')}>Completed ({completedTasks.length})</button>
          <button className="cut-btn btn-primary" onClick={() => {setLegacy(undefined);setTab('add');}}><Plus size={16}/> New quest</button>
        </nav>
        <p className="quest-hint">Daily quests{isPhysical && ' and workout templates'} reset at midnight ({zone}). {isPhysical ? 'Use Do more to log another set.' : 'Personal quests are one-time.'}</p>
        {tab === 'daily' && <QuestLibrary category={category} tasks={daily} completed={completedSet} {...actions}/>}
        {(tab === 'mine' || tab === 'completed') && <div className="quest-grid">
          {(tab === 'mine' ? mine : completedTasks).map(task => <QuestCard key={task.id} task={task}
            done={completedSet.has(task.id)} {...actions} revise={t => {setLegacy(t);setTab('add');}}/>)}
          {!(tab === 'mine' ? mine : completedTasks).length && <p className="quest-empty">{tab === 'mine' ? 'Select New quest to create a personal goal.' : 'Completed daily and personal quests will appear here.'}</p>}
        </div>}
        {tab === 'add' && <QuestEditor key={legacy?.id ?? 'new'} category={category} onSave={onSave} legacy={legacy} finished={() => setTab('mine')}/>}
        {tab === 'create' && <QuestEditor category="physical" workout
          savedExercises={pathTasks.filter(t => t.scoring && t.id.startsWith('custom-'))}
          onSave={onSave} finished={() => setTab('workouts')}/>}
        {tab === 'workouts' && <>
          <div className="workout-line"><h2 className="font-display">WORKOUT TEMPLATES</h2>
            <button className="cut-btn btn-primary" onClick={() => setTab('create')}><Plus size={16}/>New template</button>
          </div>
          {!templates.length && <p className="quest-empty">Save a single exercise or group several together, then log them individually or complete the workout together.</p>}
          {templates.map(w => {
            const remaining = w.tasks.filter(t => !completedSet.has(t.id));
            const points = remaining.reduce((sum,t) => sum+t.exp,0);
            return <section className="quest-group" key={w.id}>
              <div className="workout-line">
                <h3>{w.name} · {w.tasks.length-remaining.length}/{w.tasks.length}</h3>
                <button className="cut-btn btn-primary" disabled={!remaining.length}
                  onClick={() => void onSave({action:'workout', id:w.id})}>
                  {points ? 'Complete remaining · +'+points+' EXP' : 'Completed today'}
                </button>
              </div>
              <div className="quest-grid">{w.tasks.map(t => <QuestCard key={t.id} task={t} done={completedSet.has(t.id)} {...actions}/>)}</div>
            </section>;
          })}
        </>}
      </section>
    </div>
  );
};
