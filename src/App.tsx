import { dayNumber, rollover, summarize, type History } from './stats';
import { signOut } from 'firebase/auth';
import { auth } from './firebase';
import { authenticate } from './authService';
import { useEffect, useMemo, useState } from 'react';
import { GrowthDashboard } from './components/GrowthDashboard';
import { LoginView } from './components/LoginView';
import { MotivationModal } from './components/MotivationModal';
import { PathSelector } from './components/PathSelector';
import { account } from './account';
import { DEMO_EMAIL, DEMO_PASSWORD, getLevelInfo, getRandomQuote, INITIAL_TASKS } from './data/seed';
import type { Category, MotivationPopupData, Task } from './types';

const STORAGE_KEY = 'questline_state_v1';

interface PersistedState {
  userEmail: string;
  username: string;
  completedIds: string[];
  customTasks: Task[];
  uid?: string;
  history: History;
  zone: string;
  dates: Record<string, number>;
}

const empty: PersistedState = { history:{}, zone:Intl.DateTimeFormat().resolvedOptions().timeZone, dates: {}, username: 'Demo', userEmail: '', completedIds: [], customTasks: [] };

function loadDemo(force = false): PersistedState {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      history: data.history ?? {},
      zone: data.zone ?? empty.zone,
      dates: data.dates ?? {},
      username: 'Demo',
      userEmail: force || data.isAuthenticated ? DEMO_EMAIL : '',
      completedIds: Array.isArray(data.completedIds) ? data.completedIds : [],
      customTasks: Array.isArray(data.customTasks) ? data.customTasks : [],
    };
  } catch {
    return force ? { ...empty, userEmail: DEMO_EMAIL } : empty;
  }
}

export function App() {
  const [saved, setState] = useState<PersistedState>(empty);
  const [clock, setClock] = useState(() => dayNumber(Date.now(), saved.zone));
  useEffect(() => {
    const refresh = () => setClock(dayNumber(Date.now(), saved.zone));
    refresh();
    const timer = setInterval(refresh, 1000);
    window.addEventListener('focus', refresh);
    return () => { clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [saved.zone]);
  const state = useMemo(() => rollover(saved, INITIAL_TASKS, clock), [saved, clock]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [popup, setPopup] = useState<MotivationPopupData | null>(null);

  useEffect(() => {
    let active = true;
    auth.authStateReady().then(async () => {
      if (!active) return;
      const user = auth.currentUser;
      const data = user ? await account<PersistedState>('session', {}, user.uid) : loadDemo();
      if (active) setState(data);
    }).catch(err => {
      if (active) setError(err.message);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function saveDemo(next: PersistedState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...next, isAuthenticated: !!next.userEmail }));
    } catch {
      setError('Demo progress could not be saved in this browser.');
    }
    setState(next);
  }

  async function save(action: string, payload: object, next: PersistedState) {
    setError('');
    if (!state.uid) {
      const dates = {...state.dates};
      if ('id' in payload && typeof payload.id === 'string') {
        if (action === 'complete') dates[payload.id] = Date.now();
        if (action === 'undo') delete dates[payload.id];
      }
      saveDemo({...next, dates});
      return true;
    }
    setSaving(true);
    try {
      const data = await account<PersistedState>(action, payload, state.uid);
      setState({ ...data, uid: state.uid });
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  const allTasks = useMemo(() => [...state.customTasks, ...INITIAL_TASKS], [state.customTasks]);

  const triggerMotivation = (type: MotivationPopupData['type'] = 'motivation') => {
    const q = getRandomQuote();
    setPopup({
      id: Date.now(),
      type,
      title: q.title,
      quote: q.quote,
      subtext: q.subtext,
    });
  };

  const handleLogin = async (email: string, password: string, register: boolean, username: string) => {
    setError('');
    if (!register && email === DEMO_EMAIL && password === DEMO_PASSWORD) {
      await signOut(auth);
      saveDemo(loadDemo(true));
    } else {
      const user = await authenticate(email, password, register, username);
      try {
        setState(await account<PersistedState>('session', {}, user.uid));
      } catch (err) {
        if (register) throw new Error('Account created. Sign in again to finish loading your profile.');
        throw err;
      }
    }
    setActiveCategory(null);
    triggerMotivation('login');
  };

  const handleLogout = async () => {
    setError('');
    if (state.uid) {
      try {
        await signOut(auth);
      } catch {
        setError('Could not sign out. Try again.');
        return;
      }
      setState(empty);
    } else {
      saveDemo({ ...state, userEmail: '' });
    }
    setActiveCategory(null);
    setPopup(null);
  };

  const handleCompleteTask = async (task: Task) => {
    if (state.completedIds.includes(task.id)) return;

    const totals = summarize(allTasks, state.completedIds, state.history);
    const prevExp = totals.physical.exp + totals.career.exp;
    const prevLevel = getLevelInfo(prevExp).level;

    const newCompleted = [...state.completedIds, task.id];
    const nextExp = prevExp + task.exp;
    const nextInfo = getLevelInfo(nextExp);

    if (!await save('complete', { id: task.id }, { ...state, completedIds: newCompleted })) return;

    const q = getRandomQuote();
    if (nextInfo.level > prevLevel) {
      setPopup({
        id: Date.now(),
        type: 'levelup',
        title: `LEVEL ${nextInfo.level} UNLOCKED`,
        quote: q.quote,
        subtext: `You ascended to ${nextInfo.rank.name} — ${nextInfo.rank.title}.`,
        expGained: task.exp,
        newLevel: nextInfo.level,
        newRank: nextInfo.rank.name,
      });
    } else {
      setPopup({
        id: Date.now(),
        type: 'complete',
        title: task.title.toUpperCase(),
        quote: q.quote,
        subtext: q.subtext,
        expGained: task.exp,
      });
    }
  };

  const handleUndoTask = (taskId: string) => {
    void save('undo', { id: taskId }, { ...state, completedIds: state.completedIds.filter(id => id !== taskId) });
  };

  const handleAddCustomTask = (task: Task) => {
    return save('add', { task }, { ...state, customTasks: [task, ...state.customTasks] });
  };

  return (
    <main inert={saving}>
      {error && <p role="alert" style={{ padding: 16, color: '#fda4af' }}>{error}</p>}
      {loading ? <p>Loading profile...</p> : !state.userEmail ? (
        <LoginView onLogin={handleLogin} />
      ) : activeCategory === null ? (
        <PathSelector today={clock}
          username={state.username} userEmail={state.userEmail} uid={state.uid}
          history={state.history} zone={state.zone} dates={state.dates} tasks={allTasks}
          completedIds={state.completedIds}
          onSelectCategory={setActiveCategory}
          onTriggerMotivation={() => triggerMotivation('motivation')}
          onLogout={handleLogout}
        />
      ) : (
        <GrowthDashboard history={state.history} zone={state.zone}
          category={activeCategory}
          allTasks={allTasks}
          completedIds={state.completedIds}
          onBack={() => setActiveCategory(null)}
          onCompleteTask={handleCompleteTask}
          onUndoTask={handleUndoTask}
          onAddCustomTask={handleAddCustomTask}
          onTriggerMotivation={() => triggerMotivation('motivation')}
        />
      )}

      <MotivationModal popup={popup} onClose={() => setPopup(null)} />
    </main>
  );
}

export default App;
