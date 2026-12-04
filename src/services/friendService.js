import { store } from './storage.js';
import { getUser, updateUser } from './userService.js';
import { notify } from './notificationService.js';

export const getFriendRequests = () => store.get('friendRequests', []);
const saveReqs = (l) => store.set('friendRequests', l);

/** 'self' | 'friends' | 'sent' | 'received' | 'none' – from `me`'s point of view. */
export function friendStatus(me, other) {
  if (!me || !other) return 'none';
  if (me === other) return 'self';
  if (getUser(me)?.friends?.includes(other)) return 'friends';
  const reqs = getFriendRequests();
  if (reqs.some((r) => r.from === me && r.to === other)) return 'sent';
  if (reqs.some((r) => r.from === other && r.to === me)) return 'received';
  return 'none';
}

export function sendFriendRequest(from, to) {
  const s = friendStatus(from, to);
  if (s === 'self') throw new Error('You cannot add yourself.');
  if (s === 'friends') throw new Error('You are already friends.');
  if (s === 'sent') throw new Error('Request already sent.');
  if (s === 'received') return acceptBetween(from, to); // they already asked: just connect
  saveReqs([...getFriendRequests(), { id: `fr-${Date.now()}`, from, to, at: new Date().toISOString() }]);
  notify(to, 'friend', `${getUser(from)?.name} sent you a friend request.`, '/friends');
}
function connect(a, b) {
  const ua = getUser(a); const ub = getUser(b); if (!ua || !ub) return;
  updateUser(a, { friends: [...new Set([...(ua.friends ?? []), b])] });
  updateUser(b, { friends: [...new Set([...(ub.friends ?? []), a])] });
}
function acceptBetween(me, other) {
  saveReqs(getFriendRequests().filter((r) => !((r.from === me && r.to === other) || (r.from === other && r.to === me))));
  connect(me, other);
  notify(other, 'friend', `${getUser(me)?.name} is now your friend.`, `/profile/${me}`);
}
export function respondFriendRequest(id, accept) {
  const r = getFriendRequests().find((x) => x.id === id); if (!r) return;
  if (accept) return acceptBetween(r.to, r.from);
  saveReqs(getFriendRequests().filter((x) => x.id !== id));
}
export const cancelFriendRequest = (from, to) => saveReqs(getFriendRequests().filter((r) => !(r.from === from && r.to === to)));
export function removeFriend(a, b) {
  const ua = getUser(a); const ub = getUser(b);
  if (ua) updateUser(a, { friends: ua.friends.filter((x) => x !== b) });
  if (ub) updateUser(b, { friends: ub.friends.filter((x) => x !== a) });
}
