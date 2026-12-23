import { StatsDashboard } from './StatsDashboard';
import { useEffect, useState } from 'react';
import { getLevelInfo } from '../data/seed';
import { Trophy } from 'lucide-react';
import { account, type Profile } from '../account';

export function Leaderboard({ uid }: { uid?: string }) {
  const [selected, setSelected] = useState<string>();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!uid) return;
    let active = true;
    const refresh = async () => {
      try {
        const rows = await account<Profile[]>('profiles', {}, uid);
        if (active) {
          setProfiles(rows);
          setError('');
        }
      } catch (err) {
        if (active) setError((err as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    };
    void refresh();
    const timer = setInterval(refresh, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [uid]);

  const member = profiles.find(p => p.uid === selected);
  if (member) return <>
    <button className="cut-btn btn-ghost" style={{marginBottom:16}} onClick={() => setSelected(undefined)}>← BACK TO LEADERBOARD</button>
    <StatsDashboard {...member} />
  </>;
  return (
    <section className="cut-card leaderboard" aria-labelledby="leaderboard-heading">
      <h2 id="leaderboard-heading" className="font-display stats-title">
        <Trophy size={17} /> LEADERBOARD
      </h2>
      {!uid ? <p>Sign in with a registered account to see the rankings. Demo progress is local.</p>
        : loading ? <p>Loading rankings...</p>
        : error ? <p role="alert">{error}</p>
        : (
          <div className="standings">
            <table aria-labelledby="leaderboard-heading">
              <thead>
                <tr><th>Place</th><th>Player</th><th aria-label="Tasks completed">Tasks</th><th aria-label="Total points">Points</th></tr>
              </thead>
              <tbody>
                {profiles.map(row => {
                  const {level, rank} = getLevelInfo(row.points);
                  return (
                    <tr key={row.uid} className={row.uid === uid ? 'current-player' : undefined}>
                      <td>#{row.rank}</td>
                      <th scope="row">
                        <button className="player-link" onClick={() => setSelected(row.uid)}>{row.username}</button> {row.uid === uid && <small>YOU</small>}
                        <div className="member-tier" style={{color:rank.accent}}>
                          <span>Level {level}</span>
                          {rank.name}
                        </div>
                      </th>
                      <td>{row.completed.toLocaleString()}</td>
                      <td>{row.points.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
    </section>
  );
}
