import { store } from './storage.js';
export const getReports = () => store.get('reports', []);
export function addReport({ type, targetId, reason, by }) {
  const text = reason.trim();
  if (text.length < 5) throw new Error('Please describe the problem in at least 5 characters.');
  if (getReports().some((r) => r.by === by && r.targetId === targetId && r.status === 'open')) throw new Error('You already reported this. An admin will review it.');
  store.set('reports', [...getReports(), { id: `rp-${Date.now()}`, type, targetId, reason: text, by, at: new Date().toISOString(), status: 'open' }]);
}
export const resolveReport = (id, status) => store.set('reports', getReports().map((r) => (r.id === id ? { ...r, status, resolvedAt: new Date().toISOString() } : r)));
