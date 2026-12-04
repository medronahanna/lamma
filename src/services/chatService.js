import { store } from './storage.js';
export const getConversations = () => store.get('conversations', []);
const save = (l) => store.set('conversations', l);
export const unreadCount = (c, userId) => { const r = c.reads?.[userId] ?? 0; return c.messages.filter((m) => m.from !== userId && new Date(m.at).getTime() > r).length; };
export const totalUnread = (userId) => getConversations().filter((c) => c.members.includes(userId)).reduce((s, c) => s + unreadCount(c, userId), 0);

export function send(convId, userId, text) {
  const body = text.trim(); if (!body) return;
  const msg = { id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, from: userId, text: body, at: new Date().toISOString() };
  save(getConversations().map((c) => (c.id === convId && c.members.includes(userId) ? { ...c, messages: [...c.messages, msg], reads: { ...c.reads, [userId]: Date.now() } } : c)));
}
export function markRead(convId, userId) {
  const c = getConversations().find((x) => x.id === convId);
  if (c && unreadCount(c, userId)) save(getConversations().map((x) => (x.id === convId ? { ...x, reads: { ...x.reads, [userId]: Date.now() } } : x)));
}
/** Creates (or updates) the group chat of an activity so it always matches organizer + participants. */
export function syncGroup(a) {
  const id = `c-${a.id}`; const members = [...new Set([a.organizerId, ...a.participants])];
  const list = getConversations(); const existing = list.find((c) => c.id === id);
  if (!existing) return save([...list, { id, type: 'group', title: a.title, activityId: a.id, members, reads: {}, messages: [] }]);
  const same = existing.members.length === members.length && members.every((m) => existing.members.includes(m));
  if (!same) save(list.map((c) => (c.id === id ? { ...c, members } : c)));
}
/** Opens the existing 1-to-1 conversation between two users or creates it. Returns its id. */
export function ensureDm(a, b) {
  const list = getConversations();
  const found = list.find((c) => c.type === 'dm' && c.members.includes(a) && c.members.includes(b));
  if (found) return found.id;
  const id = `c-dm-${Date.now()}`;
  save([...list, { id, type: 'dm', members: [a, b], reads: {}, messages: [] }]);
  return id;
}
export const removeConversation = (id) => save(getConversations().filter((c) => c.id !== id));
