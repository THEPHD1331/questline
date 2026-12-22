import type { summarize } from './stats';
import { auth } from './firebase';

export interface Profile {
  totals: ReturnType<typeof summarize>;
  rank: number;
  username: string;
  uid: string;
  completed: number;
  points: number;
}

export async function account<T>(action: string, payload: object = {}, uid: string): Promise<T> {
  const user = auth.currentUser;
  if (!user || user.uid !== uid) throw new Error('Please sign in again.');
  const token = await user.getIdToken();
  const res = await fetch('/api/account', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify({ action, ...payload, zone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
  });
  if (!res.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Account server unavailable.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
