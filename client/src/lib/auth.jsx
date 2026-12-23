import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from './api.js';
import { connectSocket, disconnectSocket } from './socket.js';
import { isTelegram, tg } from './telegram.js';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, group: null, teacher: null, loading: !!getToken() });

  const refresh = useCallback(async () => {
    // Telegram ichida: bog'langan hisob bo'lsa, avtomatik kirish
    if (!getToken() && isTelegram) {
      setState((s) => ({ ...s, loading: true }));
      try {
        const r = await api('/auth/telegram', { method: 'POST', body: { initData: tg.initData } });
        if (r.token) setToken(r.token);
      } catch {}
    }
    if (!getToken()) return setState({ user: null, loading: false });
    try {
      const me = await api('/auth/me');
      setState({ ...me, loading: false });
      connectSocket();
      if (isTelegram && !me.user.telegram_linked) {
        api('/auth/telegram/link', { method: 'POST', body: { initData: tg.initData } }).catch(() => {});
      }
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
  const logout = async () => {
    // Telegram'da chiqish = hisobni Telegram'dan uzish (boshqa hisob bilan kirish uchun)
    if (isTelegram) await api('/auth/telegram/link', { method: 'DELETE' }).catch(() => {});
    setToken(null);
    disconnectSocket();
    setState({ user: null, loading: false });
  };

  return <AuthCtx.Provider value={{ ...state, refresh, login, logout }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
