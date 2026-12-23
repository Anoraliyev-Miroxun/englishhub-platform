import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from './api.js';
import { connectSocket, disconnectSocket } from './socket.js';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, group: null, teacher: null, loading: !!getToken() });

  const refresh = useCallback(async () => {
    if (!getToken()) return setState({ user: null, loading: false });
    try {
      const me = await api('/auth/me');
      setState({ ...me, loading: false });
      connectSocket();
    } catch {
      setToken(null);
      setState({ user: null, loading: false });
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = async (token) => {
    setToken(token);
    await refresh();
  };
  const logout = () => {
    setToken(null);
    disconnectSocket();
    setState({ user: null, loading: false });
  };

  return <AuthCtx.Provider value={{ ...state, refresh, login, logout }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
