// Контекст аутентификации: пользователь, токен, login/register/logout.
// В демо-режиме (прод без API) прозрачно использует локальный мок-логин и регистрацию.
import { useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../hooks/useAuth';
import type { ReactNode } from 'react';
import { apiLogin, apiMe, apiRegister, API_ENABLED } from '../utils/api';
import type { ApiUser } from '../utils/api';

const TOKEN_KEY = 'ww_token';
const LEGACY_KEY = 'ww_auth';

function readSession(key: string) {
  return sessionStorage.getItem(key) ?? localStorage.getItem(key);
}

function clearSession() {
  for (const store of ['sessionStorage', 'localStorage'] as const) {
    try {
      window[store].removeItem(TOKEN_KEY);
      window[store].removeItem(LEGACY_KEY);
    } catch {
      // Хранилище может быть отключено в браузере.
    }
  }
}

function persistSession(key: string, value: string, remember: boolean) {
  clearSession();
  try {
    (remember ? localStorage : sessionStorage).setItem(key, value);
  } catch {
    // Сессия остаётся доступна в памяти.
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    try {
      return readSession(TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [ready, setReady] = useState(false);

  // Восстановление сессии при старте
  useEffect(() => {
    const boot = async () => {
      if (API_ENABLED && token) {
        try {
          const { user: me } = await apiMe(token);
          setUser(me);
        } catch {
          clearSession();
          setToken(null);
        }
      } else if (!API_ENABLED) {
        try {
          const legacy = readSession(LEGACY_KEY);
          if (legacy) {
            const parsed = JSON.parse(legacy) as { email?: string; nickname?: string };
            setUser({
              id: 0,
              email: parsed.email ?? 'demo@wuwa.gg',
              nickname: parsed.nickname || 'Rover',
              role: 'user',
            });
          }
        } catch {
          /* битый legacy — игнорируем */
        }
      }
      setReady(true);
    };
    boot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string, remember = true) => {
    if (API_ENABLED) {
      const payload = await apiLogin(email, password);
      persistSession(TOKEN_KEY, payload.token, remember);
      setToken(payload.token);
      setUser(payload.user);
    } else {
      const fallbackNick = email.includes('@') ? email.split('@')[0] : 'Rover';
      persistSession(LEGACY_KEY, JSON.stringify({ email, nickname: fallbackNick || 'Rover' }), remember);
      setUser({ id: 0, email, nickname: fallbackNick || 'Rover', role: 'user' });
    }
  };

  const register = async (email: string, password: string, nickname: string, remember = true) => {
    if (API_ENABLED) {
      const payload = await apiRegister(email, password, nickname);
      persistSession(TOKEN_KEY, payload.token, remember);
      setToken(payload.token);
      setUser(payload.user);
    } else {
      const cleanNick = nickname.trim() || 'Rover';
      persistSession(LEGACY_KEY, JSON.stringify({ email, nickname: cleanNick }), remember);
      setUser({ id: 0, email, nickname: cleanNick, role: 'user' });
    }
  };

  const logout = () => {
    clearSession();
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, token, ready, demo: !API_ENABLED, login, register, logout }),
    [user, token, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
