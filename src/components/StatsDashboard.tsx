import { useState } from 'react';
import { Award, Shield, Swords, Gem, Crown, Flame, Code2, Dumbbell, ChevronLeft, ChevronRight } from 'lucide-react';
import { getLevelInfo, MAX_LEVEL } from '../data/seed';
import { activity, paths, type History, type Dates, type summarize } from '../stats';
import type { Task } from '../types';

const emblems = [Shield, Swords, Award, Gem, Crown];

export function Milestones({level}: {level: number}) {
  return <div className="milestones">
    {Array.from({length: MAX_LEVEL / 5}, (_, i) => {
      const target = (i + 1) * 5;
      const Icon = emblems[Math.floor(i / 4)];
      return <div key={target} className={level >= target ? 'earned' : target - level < 5 ? 'next' : ''}
        aria-label={'Level ' + target + (level >= target ? ' earned' : ' locked')}>
        <Icon size={24} />
        <svg width="40" height="8" viewBox="0 0 40 8" aria-hidden>
          {Array.from({length: i % 4 + 1}, (_, j) =>
            <path key={j} fill="currentColor" transform={'translate(' + (20 + 9*j - 4.5*(i%4)) + ' 4)'} d="M0 -4 4 0 0 4 -4 0Z"/>)}
        </svg>
        LV {target}
      </div>;
    })}
  </div>;
}

interface Props {
  username: string;
  totals: ReturnType<typeof summarize>;
  rank?: number;
  personal?: {today: number, email: string, tasks: Task[], dates: Dates, history: History, zone:string};
}

export function StatsDashboard({username, totals, rank, personal}: Props) {
  const [offset, setOffset] = useState(0);
  const today = personal?.today ?? 0;
  const info = getLevelInfo(totals.physical.exp + totals.career.exp);
  const count = totals.physical.count + totals.career.count;
  const {days, streak} = activity(personal?.tasks ?? [], personal?.dates ?? {}, today, personal?.history, personal?.zone);
  const first = Math.min(today, ...days.keys());
  const dateLabel = (day: number) => new Date(day * 86400000).toLocaleDateString(undefined,
    {weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'});
  return <>
    <section className="cut-card profile-panel player">
      <h2 className="font-display stats-title">{personal ? 'MY PROFILE' : 'STATS DASHBOARD · #' + rank}</h2>
      <h3 className="font-display">{username}</h3>
      {personal && <p>{personal.email}</p>}
      <dl>
        <div><dt>Level {info.level}</dt><dd style={{color:info.rank.accent}}>{info.rank.name}</dd></div>
        <div><dt>Tasks completed</dt><dd>{count}</dd></div>
        <div><dt>Total points</dt><dd>{info.totalExp.toLocaleString()} EXP</dd></div>
      </dl>
      <div className="xp-bar-track"><div className="xp-bar-fill" style={{width: info.progressPercent + '%'}} /></div>
      <p>{info.isMaxLevel ? 'Maximum level' : (info.expForNext - info.expIntoLevel) + ' EXP to level ' + (info.level + 1)}</p>
      <div className="path-totals">
        {paths.map(path => <div key={path}>
          <h4>{path === 'physical' ? <Dumbbell size={18}/> : <Code2 size={18}/>}{path.toUpperCase()}</h4>
          <p>{totals[path].count} completed · {totals[path].exp} EXP</p>
          {personal && <strong><Flame size={17}/> {streak(path)} day streak</strong>}
        </div>)}
      </div>
    </section>
    {personal && <section className="cut-card profile-panel daily">
      <header>
        <h2 className="font-display stats-title">DAILY ACTIVITY</h2>
        <button aria-label="Previous seven days" disabled={today-offset-6 <= first} onClick={() => setOffset(offset+7)}><ChevronLeft/></button>
        <button aria-label="Next seven days" disabled={!offset} onClick={() => setOffset(offset-7)}><ChevronRight/></button>
      </header>
      <table>
        <thead><tr><th>Day</th><th>Physical</th><th>Career</th><th>EXP</th></tr></thead>
        <tbody>{Array.from({length:7}, (_, i) => {
          const day = today-offset-i;
          const row = days.get(day);
          return <tr key={day} className={row ? 'active-day' : ''}>
            <th>{day === today ? 'Today' : dateLabel(day)}</th>
            <td>{row?.physical ?? 0}</td><td>{row?.career ?? 0}</td><td>{row?.exp ?? 0}</td>
          </tr>;
        })}</tbody>
      </table>
      <p>{personal.zone} · Complete a task in each path daily to keep both streaks going.</p>
      {personal.history.undated && <p>Older tasks without dates count only toward totals.</p>}
    </section>}
    <section className="cut-card profile-panel">
      <h2 className="font-display stats-title">LEVEL MILESTONES</h2>
      <Milestones level={info.level}/>
    </section>
  </>;
}
