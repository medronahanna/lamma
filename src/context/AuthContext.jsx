import { createContext, useContext, useMemo, useCallback, useState } from 'react';
import { session, store } from '../services/storage.js';
import { authenticate, getUsers, isRestricted, updateUser } from '../services/userService.js';
import { useSync } from '../hooks/useSync.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [userId, setUserId] = useState(() => session.get()?.userId ?? null);
  const users = useSync(getUsers);
  const user = users.find((u) => u.id === userId && !isRestricted(u)) ?? null;
  const login = useCallback((email, password) => { const u = authenticate(email, password); session.set({ userId: u.id }); setUserId(u.id); return u; }, []);
  const loginAs = useCallback((u) => { session.set({ userId: u.id }); setUserId(u.id); }, []);
  const logout = useCallback(() => { session.clear(); setUserId(null); }, []);
  const resetData = useCallback(() => { store.resetAll(); session.clear(); window.location.assign('/'); }, []);
  const becomeOrganizer = useCallback(() => updateUser(userId, { canOrganize: true }), [userId]);
  const role = user ? (user.role === 'admin' ? 'admin' : user.canOrganize ? 'organizer' : 'user') : 'guest';
  const value = useMemo(() => ({ user, role, isAuthenticated: !!user, login, loginAs, logout, resetData, becomeOrganizer }), [user, role, login, loginAs, logout, resetData, becomeOrganizer]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
