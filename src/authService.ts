import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from './firebase';
import { DEMO_EMAIL } from './data/seed';

export async function authenticate(email: string, password: string, register: boolean, username: string) {
  if (email === DEMO_EMAIL) throw new Error('This address is reserved for the demo.');
  if (!register) return (await signInWithEmailAndPassword(auth, email, password)).user;
  if (!username || username.length > 32) throw new Error('Enter a username of up to 32 characters.');
  if (password.length < 8) throw new Error('Use at least 8 characters for your password.');
  const {user} = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, {displayName: username});
  await user.getIdToken(true);
  return user;
}
