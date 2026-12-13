import { createContext, useContext } from 'react';
import type { ApiUser } from '../utils/api';

interface AuthState {
  user: ApiUser | null;
  token: string | null;
  ready: boolean;
  demo: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (email: string, password: string, nickname: string, remember?: boolean) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth вызван вне AuthProvider');
  return ctx;
}