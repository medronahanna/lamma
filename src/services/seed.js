import { store } from './storage.js';
import { mockUsers } from '../data/mockUsers.js';
import { mockActivities } from '../data/mockActivities.js';
import { mockConversations } from '../data/mockMessages.js';
const VERSION = 'seed-v5';

const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
const N = (userId, type, text, link, min, read = false) => ({ id: `n-seed-${userId}-${min}`, userId, type, text, link, at: ago(min), read });

/** Every activity gets a group chat (organizer + participants), like the app creates for new ones. */
function withGroups() {
  const list = mockConversations.map((c) => ({ ...c }));
  mockActivities.forEach((a) => {
    const id = `c-${a.id}`;
    if (!list.some((c) => c.id === id)) list.push({ id, type: 'group', title: a.title, activityId: a.id, members: [...new Set([a.organizerId, ...a.participants])], reads: {}, messages: [] });
  });
  return list;
}

export function ensureSeed() {
  if (store.get('seedVersion') === VERSION) return;
  store.resetAll();
  store.set('users', mockUsers); store.set('activities', mockActivities); store.set('conversations', withGroups()); store.set('awards', []);
  store.set('notifications', [
    N('u-user', 'request', 'Shahd Ahmed asked to join “Friday Run on the Asyut Corniche”.', '/activities/a7', 1500),
    N('u-user', 'request', 'Dina Ashraf asked to join “Friday Run on the Asyut Corniche”.', '/activities/a7', 40),
    N('u-user', 'request', 'Yassmin Yasser asked to join “Asyut FIFA Gaming Tournament”.', '/activities/a14', 25),
    N('u-user', 'friend', 'Karim Adel sent you a friend request.', '/friends', 90),
    N('u-user', 'achievement', 'Achievement unlocked: Active Member!', '/profile', 4000, true),
    N('u-org', 'waitlist', 'Shahd Ahmed joined the waiting list of “Photography Walk: Islamic Cairo”.', '/activities/a8', 300),
    N('u-new', 'waitlist', 'You are on the waiting list for “Photography Walk: Islamic Cairo”.', '/activities/a8', 300),
    N('u-new', 'info', 'Welcome to LAMMA! Pick an activity and request to join.', '/discover', 2000, true),
  ]);
  store.set('friendRequests', [
    { id: 'fr1', from: 'u7', to: 'u-user', at: ago(90) },
    { id: 'fr2', from: 'u-new', to: 'u-user', at: ago(200) },
    { id: 'fr3', from: 'u-user', to: 'u6', at: ago(600) },
  ]);
  store.set('reports', [
    { id: 'rp1', type: 'activity', targetId: 'a9', reason: 'The venue address looks incomplete.', by: 'u9', at: ago(500), status: 'open' },
    { id: 'rp2', type: 'user', targetId: 'u-new', reason: 'Posted off-topic links in a group chat.', by: 'u7', at: ago(1200), status: 'open' },
  ]);
  store.set('customCategories', []); store.set('hiddenCategories', []);
  store.set('seedVersion', VERSION);
}
