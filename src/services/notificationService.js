import { store } from './storage.js';

export const getNotifications = () => store.get('notifications', []);
export const notificationsFor = (userId) => getNotifications().filter((n) => n.userId === userId).sort((a, b) => new Date(b.at) - new Date(a.at));
export const unreadNotifications = (userId) => getNotifications().filter((n) => n.userId === userId && !n.read).length;

/** type: 'request' | 'accepted' | 'declined' | 'waitlist' | 'friend' | 'achievement' | 'cancelled' | 'review' | 'info' */
export function notify(userId, type, text, link = '') {
  if (!userId) return;
  const n = { id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, userId, type, text, link, at: new Date().toISOString(), read: false };
  store.set('notifications', [...getNotifications(), n]);
}
export const markNotificationRead = (id) => store.set('notifications', getNotifications().map((n) => (n.id === id ? { ...n, read: true } : n)));
export const markAllNotificationsRead = (userId) => store.set('notifications', getNotifications().map((n) => (n.userId === userId ? { ...n, read: true } : n)));
export const clearNotifications = (userId) => store.set('notifications', getNotifications().filter((n) => n.userId !== userId));
