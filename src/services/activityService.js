import { store } from './storage.js';
import { getUser, updateUser } from './userService.js';
import { syncGroup, removeConversation } from './chatService.js';
import { notify } from './notificationService.js';
import { achievementsFor } from '../utils/achievements.js';

/** An upcoming activity whose end time has passed is shown (and can be reviewed) as completed. */
const derive = (a) => (a.status === 'upcoming' && new Date(a.startsAt).getTime() + (a.duration ?? 60) * 60000 < Date.now() ? { ...a, status: 'completed' } : a);
export const getActivities = () => store.get('activities', []).map(derive);
export const getActivity = (id) => getActivities().find((a) => a.id === id);
const save = (list) => store.set('activities', list);
const patch = (id, fn) => {
  let updated; save(getActivities().map((a) => (a.id === id ? (updated = fn(a)) : a)));
  if (updated) syncGroup(updated);
};
const nameOf = (id) => getUser(id)?.name ?? 'Someone';
const link = (a) => `/activities/${a.id}`;

export const spotsLeft = (a) => a.capacity - a.participants.length;
export const avgRating = (a) => (a.reviews.length ? a.reviews.reduce((s, r) => s + r.activityRating, 0) / a.reviews.length : null);
export function userStatus(a, userId) {
  if (!userId) return 'guest';
  if (a.organizerId === userId) return 'organizer';
  if (a.participants.includes(userId)) return 'participant';
  if (a.requests.some((r) => r.userId === userId)) return 'requested';
  if (a.waitlist.includes(userId)) return 'waitlisted';
  return 'none';
}

/** One award per (action, activity, user): streak +1 and 10 points. Also tracks explored categories and unlocks badges. */
function award(userId, key, field, category) {
  const awards = store.get('awards', []);
  const id = `${field}:${key}:${userId}`;
  if (awards.includes(id)) return;
  store.set('awards', [...awards, id]);
  const u = getUser(userId); if (!u) return;
  const cats = new Set(getActivities().filter((a) => a.participants.includes(userId) || a.organizerId === userId).map((a) => a.category));
  if (category) cats.add(category);
  const next = { [field]: (u[field] ?? 0) + 1, streak: u.streak + 1, points: u.points + 10, weekly: u.weekly + 10, monthly: u.monthly + 10, explored: Math.max(u.explored ?? 0, cats.size) };
  const before = new Set(achievementsFor(u).filter((x) => x.unlocked).map((x) => x.id));
  updateUser(userId, next);
  achievementsFor({ ...u, ...next }).filter((x) => x.unlocked && !before.has(x.id)).forEach((x) => notify(userId, 'achievement', `Achievement unlocked: ${x.name}! (+10 points for your activity)`, `/profile`));
}
function addParticipant(a, userId, reason) {
  award(userId, a.id, 'joined', a.category);
  notify(userId, 'accepted', reason === 'promoted' ? `A spot opened up – you are now in “${a.title}”.` : `You’re in! Your request for “${a.title}” was accepted.`, link(a));
  return { ...a, participants: [...a.participants, userId], requests: a.requests.filter((r) => r.userId !== userId) };
}

export function requestJoin(id, userId) {
  const a = getActivity(id);
  if (!a || a.status !== 'upcoming') throw new Error('This activity is not open for joining.');
  if (getUser(userId)?.role === 'admin') throw new Error('Admins cannot join activities.');
  if (userStatus(a, userId) !== 'none') throw new Error('You are already part of this activity.');
  if (spotsLeft(a) <= 0) {
    patch(id, (x) => ({ ...x, waitlist: [...x.waitlist, userId] }));
    notify(a.organizerId, 'waitlist', `${nameOf(userId)} joined the waiting list of “${a.title}”.`, link(a));
    return 'waitlisted';
  }
  patch(id, (x) => ({ ...x, requests: [...x.requests, { userId, at: new Date().toISOString() }] }));
  notify(a.organizerId, 'request', `${nameOf(userId)} asked to join “${a.title}”.`, link(a));
  return 'requested';
}
/** Self-leave (or organizer removal when `byOrganizer` is true). Promotes the first person on the waiting list. */
export function leave(id, userId, byOrganizer = false) {
  const before = getActivity(id); if (!before) return;
  patch(id, (a) => {
    let next = { ...a, requests: a.requests.filter((r) => r.userId !== userId), waitlist: a.waitlist.filter((w) => w !== userId) };
    if (a.participants.includes(userId)) {
      next.participants = a.participants.filter((p) => p !== userId);
      if (next.waitlist.length) { const [first, ...rest] = next.waitlist; next = addParticipant({ ...next, waitlist: rest }, first, 'promoted'); }
    }
    return next;
  });
  if (byOrganizer) notify(userId, 'declined', `You were removed from “${before.title}” by the organizer.`, link(before));
  else if (before.participants.includes(userId)) notify(before.organizerId, 'info', `${nameOf(userId)} left “${before.title}”.`, link(before));
}
export function decideRequest(id, userId, accept) {
  const before = getActivity(id);
  patch(id, (a) => {
    const rest = { ...a, requests: a.requests.filter((r) => r.userId !== userId) };
    if (!accept) return rest;
    return spotsLeft(a) > 0 ? addParticipant(rest, userId, 'accepted') : { ...rest, waitlist: [...rest.waitlist, userId] };
  });
  if (!before) return;
  if (!accept) notify(userId, 'declined', `Your request to join “${before.title}” was declined.`, link(before));
  else if (spotsLeft(before) <= 0) notify(userId, 'waitlist', `“${before.title}” is full – you were moved to the waiting list.`, link(before));
}
export function cancelActivity(id) {
  const a = getActivity(id); if (!a) return;
  patch(id, (x) => ({ ...x, status: 'cancelled' }));
  [...a.participants, ...a.requests.map((r) => r.userId), ...a.waitlist].filter((u) => u !== a.organizerId)
    .forEach((u) => notify(u, 'cancelled', `“${a.title}” was cancelled.`, link(a)));
}
/** Admin only: removes the activity and its group chat completely. */
export function deleteActivity(id) {
  const a = getActivity(id); if (!a) return;
  save(getActivities().filter((x) => x.id !== id)); removeConversation(`c-${id}`);
  if (a.status === 'upcoming') [...a.participants, ...a.requests.map((r) => r.userId), ...a.waitlist, a.organizerId]
    .forEach((u) => notify(u, 'cancelled', `“${a.title}” was removed by an administrator.`));
}
export function createActivity(data, organizerId) {
  const id = `a-${Date.now()}`;
  save([...getActivities(), { ...data, id, organizerId, participants: [], requests: [], waitlist: [], reviews: [], status: 'upcoming' }]);
  award(organizerId, id, 'created', data.category);
  syncGroup(getActivity(id));
  (getUser(organizerId)?.friends ?? []).forEach((f) => notify(f, 'info', `${nameOf(organizerId)} created a new activity: “${data.title}”.`, `/activities/${id}`));
  return id;
}
export function addReview(id, review) {
  const a = getActivity(id);
  if (a.status !== 'completed') throw new Error('You can review an activity after it is completed.');
  if (!a.participants.includes(review.userId)) throw new Error('Only participants can review.');
  if (a.reviews.some((r) => r.userId === review.userId)) throw new Error('You have already reviewed this activity.');
  patch(id, (x) => ({ ...x, reviews: [...x.reviews, { ...review, id: `r-${Date.now()}`, at: new Date().toISOString() }] }));
  notify(a.organizerId, 'review', `${nameOf(review.userId)} reviewed “${a.title}”.`, link(a));
}
