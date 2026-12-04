import { createContext, useCallback, useMemo, useState } from 'react';
import * as authService from '../services/authService.js';
import { TOKEN_KEY } from '../services/apiClient.js';

const USER_KEY = 'servilink.user';

export const AuthContext = createContext(null);

function readStored() {
  for (const store of [window.localStorage, window.sessionStorage]) {
    const raw = store.getItem(USER_KEY);
    if (raw && store.getItem(TOKEN_KEY)) {
      try {
        return JSON.parse(raw);
      } catch {
        /* ignore corrupt value */
      }
    }
  }
  return null;
}

function clearStored() {
  [window.localStorage, window.sessionStorage].forEach((s) => {
    s.removeItem(TOKEN_KEY);
    s.removeItem(USER_KEY);
  });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStored);

  // remember = true keeps the session after the browser closes (localStorage)
  const login = useCallback(async ({ remember, ...credentials }) => {
    const { token, user: u } = await authService.login(credentials);
    clearStored();
    const store = remember ? window.localStorage : window.sessionStorage;
    store.setItem(TOKEN_KEY, token);
    store.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout().catch(() => {});
    clearStored();
    setUser(null);
  }, []);

  // A0b: the admin session is created after 2FA, outside authService.login.
  const startSession = useCallback(({ token, user: u }, remember = false) => {
    clearStored();
    const store = remember ? window.localStorage : window.sessionStorage;
    store.setItem(TOKEN_KEY, token);
    store.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  // After a profile edit: keep the header name/photo in step without signing in again.
  const updateUser = useCallback((patch) => {
    setUser((u) => {
      const next = { ...u, ...patch };
      [window.localStorage, window.sessionStorage].forEach((s) => s.getItem(USER_KEY) && s.setItem(USER_KEY, JSON.stringify(next)));
      return next;
    });
  }, []);

  const value = useMemo(() => ({ user, isAuthenticated: !!user, login, logout, updateUser, startSession }), [user, login, logout, updateUser, startSession]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
