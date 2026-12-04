import { spotsLeft } from '../services/activityService.js';
/** Transparent scoring: every point is explained in `reasons`. Max 100. */
export function recommend(a, user) {
  let score = 0; const reasons = [];
  if (user?.interests?.includes(a.category)) { score += 50; reasons.push(`Matches your interest in ${a.category}`); }
  if (user?.city && a.city === user.city && a.mode === 'offline') { score += 25; reasons.push(`In ${a.city}, your city`); }
  if (a.mode === 'online') { score += 5; }
  if (spotsLeft(a) > 0) { score += 15; reasons.push('Spots available'); }
  const days = (new Date(a.startsAt) - Date.now()) / 86400000;
  if (days >= 0 && days <= 7) { score += 10; reasons.push('Happening this week'); }
  return { score, reasons };
}
