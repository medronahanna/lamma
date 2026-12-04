// Single place that touches storage so a real API can replace it later.
const PREFIX = 'lamma:';
export const store = {
  get(key, fallback) { try { const v = localStorage.getItem(PREFIX + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* quota */ } window.dispatchEvent(new Event('lamma:change')); },
  resetAll() { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)); },
};
// Session lives in sessionStorage: each browser TAB keeps its own identity.
export const session = {
  get() { try { return JSON.parse(sessionStorage.getItem(PREFIX + 'session')); } catch { return null; } },
  set(v) { sessionStorage.setItem(PREFIX + 'session', JSON.stringify(v)); },
  clear() { sessionStorage.removeItem(PREFIX + 'session'); },
};
