import { store } from './storage.js';
import { ACCOUNT_PASSWORD } from '../data/mockUsers.js';
/** A timeout is a temporary lock-out; a ban is permanent until an admin lifts it. */
export const isTimedOut = (u) => !!u?.timeoutUntil && new Date(u.timeoutUntil).getTime() > Date.now();
export const isRestricted = (u) => !!u && (u.blocked || isTimedOut(u));
export const getUsers = () => store.get('users', []);
export const getUser = (id) => getUsers().find((u) => u.id === id);
export function updateUser(id, patch) { store.set('users', getUsers().map((u) => (u.id === id ? { ...u, ...patch } : u))); }
/** `login` is a username or an email address (case-insensitive). */
export function authenticate(login, password) {
  const key = String(login ?? '').trim().toLowerCase();
  const user = key && getUsers().find((u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key);
  if (!user || password !== (user.password ?? ACCOUNT_PASSWORD)) throw new Error('Username/email or password is incorrect.');
  if (user.blocked) throw new Error(`This account has been banned by an administrator.${user.banReason ? ` Reason: ${user.banReason}` : ''}`);
  if (isTimedOut(user)) throw new Error(`This account is on timeout until ${new Date(user.timeoutUntil).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}.${user.timeoutReason ? ` Reason: ${user.timeoutReason}` : ''}`);
  return user;
}
export function register({ name, username, email, password, interests, city }) {
  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) throw new Error('An account with this email already exists.');
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) throw new Error('This username is taken.');
  const u = { id: `u-${Date.now()}`, name, username, email, password, city, interests, role: 'user', canOrganize: false, blocked: false, timeoutUntil: null, friends: [], bio: '', points: 0, weekly: 0, monthly: 0, joined: 0, created: 0, streak: 0, explored: 0 };
  store.set('users', [...users, u]);
  return u;
}
export function rankedUsers(period = 'all') {
  const key = { all: 'points', weekly: 'weekly', monthly: 'monthly' }[period];
  return getUsers().filter((u) => u.role !== 'admin' && !isRestricted(u)).sort((a, b) => b[key] - a[key]);
}
export const setBanned = (id, banned, reason = '') => updateUser(id, { blocked: banned, banReason: banned ? reason.trim() : '', ...(banned ? { timeoutUntil: null, timeoutReason: '' } : {}) });
/** Locks the account out for `ms` milliseconds. */
export function timeoutUser(id, ms, reason = '') {
  if (!(ms >= 60000)) throw new Error('Timeout must be at least 1 minute.');
  updateUser(id, { timeoutUntil: new Date(Date.now() + ms).toISOString(), timeoutReason: reason.trim() });
}
export const clearTimeoutFor = (id) => updateUser(id, { timeoutUntil: null, timeoutReason: '' });
export const setOrganizer = (id, canOrganize) => updateUser(id, { canOrganize });
